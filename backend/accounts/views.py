
from rest_framework import generics
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework import status

from django.contrib.auth import authenticate, get_user_model
from django.shortcuts import get_object_or_404

from rest_framework.authtoken.models import Token

from .serializers import RegisterSerializer

User = get_user_model()


class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]


class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        login_value = request.data.get('username', '').strip()
        password = request.data.get('password')

        if not login_value or not password:
            return Response({
                'message': 'Please enter your username or email and password.'
            }, status=status.HTTP_400_BAD_REQUEST)

        # First, try logging in using the username.
        user = authenticate(
            request,
            username=login_value,
            password=password
        )

        # If username authentication fails, try the email address.
        if user is None:
            matching_user = User.objects.filter(
                email__iexact=login_value
            ).first()

            if matching_user:
                user = authenticate(
                    request,
                    username=matching_user.username,
                    password=password
                )

        if user is not None:
            token, created = Token.objects.get_or_create(user=user)

            return Response({
                'message': 'Login successful',
                'token': token.key,
                'username': user.username,
                'is_staff': user.is_staff,
                'is_superuser': user.is_superuser
            })

        return Response({
            'message': 'Invalid username or password'
        }, status=status.HTTP_400_BAD_REQUEST)


class UserListView(APIView):

    def get(self, request):
        if not request.user.is_superuser:
            return Response(
                {'message': 'Only platform administrators can view users.'},
                status=status.HTTP_403_FORBIDDEN
            )

        users = User.objects.all().order_by('-date_joined')

        user_data = users.values(
            'id',
            'username',
            'email',
            'first_name',
            'last_name',
            'date_joined',
            'is_active'
        )

        return Response(user_data)


class UserStatusUpdateView(APIView):

    def patch(self, request, pk):
        if not request.user.is_superuser:
            return Response(
                {'message': 'Only platform administrators can manage users.'},
                status=status.HTTP_403_FORBIDDEN
            )

        user = get_object_or_404(User, pk=pk)

        # Prevent the administrator from deactivating their own account.
        if user.pk == request.user.pk:
            return Response(
                {'message': 'You cannot deactivate your own account.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Protect other platform administrator accounts.
        if user.is_superuser:
            return Response(
                {'message': 'You cannot change another platform administrator account here.'},
                status=status.HTTP_403_FORBIDDEN
            )

        is_active = request.data.get('is_active')

        if not isinstance(is_active, bool):
            return Response(
                {'message': 'Please provide a valid account status.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        user.is_active = is_active
        user.save(update_fields=['is_active'])

        return Response({
            'message': 'User account status updated successfully.',
            'user_id': user.id,
            'is_active': user.is_active
        })
