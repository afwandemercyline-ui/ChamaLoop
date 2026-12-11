

from django.urls import path
from .views import RegisterView, LoginView, UserListView, UserStatusUpdateView

urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', LoginView.as_view(), name='login'),
    path('users/', UserListView.as_view(), name='user-list'),
    path(
        'users/<int:pk>/status/',
        UserStatusUpdateView.as_view(),
        name='user-status-update'
    ),
]
