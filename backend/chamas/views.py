
from django.contrib.auth import get_user_model
from django.db import transaction

from rest_framework import generics, permissions, status
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Chama, Membership
from .serializers import (
    ChamaSerializer,
    MembershipSerializer,
    AddMemberSerializer
)


User = get_user_model()


class ChamaListCreateView(generics.ListCreateAPIView):
    serializer_class = ChamaSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):

        # Platform admin can see ALL chamas.
        if self.request.user.is_superuser:
            return Chama.objects.all().order_by('-created_at')

        # Ordinary users can only see chamas they belong to.
        return Chama.objects.filter(
            memberships__user=self.request.user,
            memberships__is_active=True
        ).distinct().order_by('-created_at')

    @transaction.atomic
    def perform_create(self, serializer):
        chama = serializer.save(created_by=self.request.user)

        Membership.objects.create(
            user=self.request.user,
            chama=chama,
            role=Membership.Role.CHAIRPERSON
        )


class MembershipListView(generics.ListAPIView):
    serializer_class = MembershipSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):

        # Platform admin can see ALL memberships across ChamaLoop.
        if self.request.user.is_superuser:
            return Membership.objects.all().select_related(
                'user', 'chama'
            ).order_by('joined_at')

        # Ordinary users can only see memberships
        # belonging to chamas they are members of.
        return Membership.objects.filter(
            chama__memberships__user=self.request.user,
            chama__memberships__is_active=True,
            chama__is_active=True
        ).select_related(
            'user', 'chama'
        ).distinct().order_by('joined_at')


class AddMemberView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    @transaction.atomic
    def post(self, request):
        serializer = AddMemberSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        chama_id = request.data.get('chama')

        if not chama_id:
            raise ValidationError({
                'chama': 'Please provide a chama ID.'
            })

        
class DeleteChamaView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def delete(self, request, chama_id):

        # Only platform administrators can deactivate chamas.
        if not request.user.is_superuser:
            raise PermissionDenied(
                'Only a platform administrator can delete a chama.'
            )

        chama = Chama.objects.filter(
            id=chama_id,
            is_active=True
        ).first()

        if not chama:
            return Response(
                {'error': 'Chama not found or already deleted.'},
                status=status.HTTP_404_NOT_FOUND
            )

        # Soft delete: preserve financial and membership records.
        chama.is_active = False
        chama.save(update_fields=['is_active'])

        return Response(
            {'message': f'{chama.name} has been deactivated successfully.'},
            status=status.HTTP_200_OK
        )


        # Find the selected active chama.
        chama = Chama.objects.filter(
            id=chama_id,
            is_active=True
        ).first()

        if not chama:
            raise ValidationError({
                'chama': 'The selected chama does not exist or is inactive.'
            })

        # PLATFORM ADMIN PERMISSION
        # A Django superuser can add members to any active chama.
        if request.user.is_superuser:
            pass

        else:
            # Ordinary users must be chairpersons
            # of the particular chama.
            chairperson_membership = Membership.objects.filter(
                user=request.user,
                chama=chama,
                role=Membership.Role.CHAIRPERSON,
                is_active=True,
                chama__is_active=True
            ).first()

            if not chairperson_membership:
                raise PermissionDenied(
                    'Only the chairperson of this chama or a platform administrator can add members.'
                )

        # Find an existing ChamaLoop account using email.
        email = serializer.validated_data['email']

        member = User.objects.filter(
            email__iexact=email
        ).first()

        if not member:
            raise ValidationError({
                'email': 'No registered ChamaLoop user was found with this email.'
            })

        # Prevent duplicate membership.
        membership, created = Membership.objects.get_or_create(
            user=member,
            chama=chama,
            defaults={
                'role': serializer.validated_data['role'],
                'is_active': True
            }
        )

        if not created:
            if membership.is_active:
                raise ValidationError({
                    'email': 'This user is already a member of this chama.'
                })

            # Reactivate an existing inactive membership.
            membership.role = serializer.validated_data['role']
            membership.is_active = True
            membership.save(update_fields=['role', 'is_active'])

        return Response(
            {
                'message': 'Member added successfully.',
                'membership': MembershipSerializer(membership).data
            },
            status=status.HTTP_201_CREATED
        )
