
from django.utils import timezone
from chamas.models import Membership

from rest_framework import generics, permissions, status, serializers
from rest_framework.exceptions import PermissionDenied
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Loan
from .serializers import LoanSerializer


class LoanListCreateView(generics.ListCreateAPIView):

    serializer_class = LoanSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user

        queryset = Loan.objects.select_related(
            'borrower__user',
            'borrower__chama',
            'approved_by'
        )

        if user.is_staff or user.is_superuser:
            return queryset.all().order_by('-application_date')

        return queryset.filter(
            borrower__user=user
        ).order_by('-application_date')

    def perform_create(self, serializer):

        user = self.request.user

        membership_id = self.request.data.get('borrower')

        if not membership_id:
            raise serializers.ValidationError({
                'borrower': 'Please select your chama membership.'
            })

        try:
            membership = Membership.objects.select_related(
                'chama'
            ).get(
                id=membership_id,
                user=user,
                is_active=True,
                chama__is_active=True
            )

        except Membership.DoesNotExist:
            raise PermissionDenied(
                'You must have an active membership in an active chama.'
            )

        interest_rate = membership.chama.loan_interest_rate

        if interest_rate <= 0:
            raise serializers.ValidationError({
                'interest_rate': (
                    'Your chama administrator has not configured '
                    'a valid annual loan interest rate.'
                )
            })

        serializer.save(
            borrower=membership,
            interest_rate=interest_rate
        )


class LoanApprovalView(APIView):

    permission_classes = [permissions.IsAdminUser]

    def post(self, request, pk):

        try:
            loan = Loan.objects.get(pk=pk)

        except Loan.DoesNotExist:
            return Response(
                {'message': 'Loan application not found.'},
                status=status.HTTP_404_NOT_FOUND
            )

        if loan.status != Loan.Status.PENDING:
            return Response(
                {'message': 'Only pending loans can be reviewed.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        decision = request.data.get('decision')

        if decision not in ['APPROVED', 'REJECTED']:
            return Response(
                {
                    'message': (
                        'Decision must be APPROVED or REJECTED.'
                    )
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        loan.status = decision
        loan.approved_by = request.user
        loan.approval_date = timezone.localdate()
        loan.save()

        return Response({
            'message': f'Loan {decision.lower()} successfully.',
            'loan': LoanSerializer(loan).data
        })


class LoanDisbursementView(APIView):

    permission_classes = [permissions.IsAdminUser]

    def post(self, request, pk):

        try:
            loan = Loan.objects.get(pk=pk)

        except Loan.DoesNotExist:
            return Response(
                {'message': 'Loan application not found.'},
                status=status.HTTP_404_NOT_FOUND
            )

        if loan.status != Loan.Status.APPROVED:
            return Response(
                {
                    'message': 'Only approved loans can be disbursed.'
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        loan.status = Loan.Status.DISBURSED
        loan.disbursement_date = timezone.localdate()
        loan.save()

        return Response({
            'message': 'Loan disbursed successfully.',
            'loan': LoanSerializer(loan).data
        })
