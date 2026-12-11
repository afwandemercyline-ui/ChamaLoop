
from decimal import Decimal, InvalidOperation

import requests

from django.utils import timezone
from rest_framework import generics, permissions, status
from rest_framework.exceptions import PermissionDenied
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Contribution
from .serializers import ContributionSerializer
from .mpesa import initiate_stk_push
from chamas.models import Membership


class ContributionListCreateView(generics.ListCreateAPIView):
    serializer_class = ContributionSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Contribution.objects.filter(
            membership__user=self.request.user
        ).select_related(
            'membership__user',
            'membership__chama',
            'recorded_by'
        ).order_by('-payment_date', '-created_at')

    def perform_create(self, serializer):
        membership_id = self.request.data.get('membership')

        try:
            membership = Membership.objects.get(
                id=membership_id,
                user=self.request.user,
                is_active=True
            )
        except Membership.DoesNotExist:
            raise PermissionDenied(
                'You are not an active member of this chama.'
            )

        serializer.save(
            membership=membership,
            recorded_by=self.request.user
        )


class ContributionDetailView(generics.RetrieveAPIView):
    serializer_class = ContributionSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Contribution.objects.filter(
            membership__user=self.request.user
        )


class MySavingsView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        confirmed_contributions = Contribution.objects.filter(
            membership__user=request.user,
            status=Contribution.Status.CONFIRMED
        )

        total_savings = sum(
            contribution.amount
            for contribution in confirmed_contributions
        )

        return Response({
            'total_savings': total_savings,
            'total_confirmed_contributions': confirmed_contributions.count()
        })


# Initiate M-Pesa STK Push
class MpesaSTKPushView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):

        membership_id = request.data.get('membership')
        phone_number = request.data.get('phone_number')
        amount_input = request.data.get('amount')

        contribution_type = request.data.get(
            'contribution_type',
            Contribution.ContributionType.REGULAR
        )

        if not membership_id or not phone_number or not amount_input:
            return Response({
                'message': 'Membership, phone number and amount are required.'
            }, status=status.HTTP_400_BAD_REQUEST)

        # Validate contribution type
        valid_types = [
            choice[0]
            for choice in Contribution.ContributionType.choices
        ]

        if contribution_type not in valid_types:
            return Response({
                'message': 'Invalid contribution type selected.'
            }, status=status.HTTP_400_BAD_REQUEST)

        # Validate membership
        try:
            membership_queryset = Membership.objects.filter(
                id=membership_id,
                is_active=True,
                chama__is_active=True
            )

            # Superusers can initiate payments for any active membership.
            # Ordinary members can only use their own memberships.
            if not request.user.is_superuser:
                membership_queryset = membership_queryset.filter(
                    user=request.user
                )

            membership = membership_queryset.get()

        except (Membership.DoesNotExist, ValueError, TypeError):
            return Response({
                'message': (
                    'The selected membership is not active '
                    'or you do not have permission to use it.'
                )
            }, status=status.HTTP_400_BAD_REQUEST)

        # Validate payment amount
        try:
            amount = Decimal(str(amount_input))

            if not amount.is_finite() or amount < 1:
                raise ValueError()

            if amount != amount.to_integral_value():
                return Response({
                    'message': 'M-Pesa contributions must be whole shillings.'
                }, status=status.HTTP_400_BAD_REQUEST)

        except (InvalidOperation, ValueError, TypeError):
            return Response({
                'message': 'Please enter a valid contribution amount.'
            }, status=status.HTTP_400_BAD_REQUEST)

        # Create pending contribution
        contribution = Contribution.objects.create(
            membership=membership,
            amount=amount,
            contribution_type=contribution_type,
            payment_method=Contribution.PaymentMethod.MPESA,
            payment_date=timezone.localdate(),
            status=Contribution.Status.PENDING,
            recorded_by=request.user
        )

        # Initiate Safaricom STK Push
        try:
            mpesa_response = initiate_stk_push(
                phone_number=phone_number,
                amount=amount,
                account_reference=f'CL{contribution.id}',
                transaction_description='Chama contribution'
            )

            if str(mpesa_response.get('ResponseCode')) != '0':
                contribution.status = Contribution.Status.REJECTED
                contribution.save(update_fields=['status'])

                return Response({
                    'message': mpesa_response.get(
                        'ResponseDescription',
                        'M-Pesa payment request was unsuccessful.'
                    )
                }, status=status.HTTP_400_BAD_REQUEST)

            checkout_request_id = mpesa_response.get(
                'CheckoutRequestID'
            )

            if not checkout_request_id:
                return Response({
                    'message': (
                        'Payment request response did not contain '
                        'a checkout ID.'
                    ),
                    'contribution_id': contribution.id
                }, status=status.HTTP_502_BAD_GATEWAY)

            contribution.checkout_request_id = checkout_request_id

            contribution.save(
                update_fields=['checkout_request_id']
            )

            return Response({
                'message': (
                    'M-Pesa payment prompt sent. '
                    'Please check your phone.'
                ),
                'contribution_id': contribution.id,
                'checkout_request_id': checkout_request_id
            }, status=status.HTTP_201_CREATED)

        except (ValueError, requests.RequestException) as error:
            contribution.status = Contribution.Status.REJECTED

            contribution.save(update_fields=['status'])

            return Response({
                'message': 'Unable to initiate M-Pesa payment.',
                'error': str(error)
            }, status=status.HTTP_502_BAD_GATEWAY)


# Receive payment results from Safaricom
class MpesaCallbackView(APIView):
    authentication_classes = []
    permission_classes = [permissions.AllowAny]

    def post(self, request):

        callback_data = request.data.get('Body', {}).get(
            'stkCallback', {}
        )

        checkout_request_id = callback_data.get('CheckoutRequestID')
        result_code = callback_data.get('ResultCode')

        if not checkout_request_id or result_code is None:
            return Response({
                'ResultCode': 0,
                'ResultDesc': 'Callback received'
            })

        try:
            contribution = Contribution.objects.get(
                checkout_request_id=checkout_request_id
            )

        except Contribution.DoesNotExist:
            return Response({
                'ResultCode': 0,
                'ResultDesc': 'Payment record not found'
            })

        # Prevent duplicate callbacks from changing processed payments.
        if contribution.status != Contribution.Status.PENDING:
            return Response({
                'ResultCode': 0,
                'ResultDesc': 'Payment already processed'
            })

        if str(result_code) == '0':

            metadata_items = callback_data.get(
                'CallbackMetadata', {}
            ).get('Item', [])

            metadata = {
                item.get('Name'): item.get('Value')
                for item in metadata_items
                if item.get('Name') and 'Value' in item
            }

            receipt_number = metadata.get('MpesaReceiptNumber')
            paid_amount = metadata.get('Amount')

            # Confirm only when receipt and expected amount match.
            try:
                amount_matches = (
                    paid_amount is not None
                    and Decimal(str(paid_amount)) == contribution.amount
                )

            except (InvalidOperation, TypeError, ValueError):
                amount_matches = False

            if receipt_number and amount_matches:
                contribution.transaction_reference = str(receipt_number)
                contribution.status = Contribution.Status.CONFIRMED

                contribution.save(update_fields=[
                    'transaction_reference',
                    'status'
                ])

        else:
            contribution.status = Contribution.Status.REJECTED

            contribution.save(update_fields=['status'])

        return Response({
            'ResultCode': 0,
            'ResultDesc': 'Callback processed'
        })
