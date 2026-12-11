
from django.urls import path

from .views import (
    ContributionListCreateView,
    ContributionDetailView,
    MySavingsView,
    MpesaSTKPushView,
    MpesaCallbackView
)

urlpatterns = [
    path(
        '',
        ContributionListCreateView.as_view(),
        name='contribution-list-create'
    ),

    path(
        '<int:pk>/',
        ContributionDetailView.as_view(),
        name='contribution-detail'
    ),

    path(
        'my-savings/',
        MySavingsView.as_view(),
        name='my-savings'
    ),

    path(
        'mpesa/stk-push/',
        MpesaSTKPushView.as_view(),
        name='mpesa-stk-push'
    ),

    path(
        'mpesa/callback/',
        MpesaCallbackView.as_view(),
        name='mpesa-callback'
    ),
]
