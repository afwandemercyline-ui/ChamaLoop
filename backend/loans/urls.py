
from django.urls import path

from .views import (
    LoanListCreateView,
    LoanApprovalView,
    LoanDisbursementView,
)

urlpatterns = [
    path('', LoanListCreateView.as_view(), name='loan-list-create'),

    path(
        '<int:pk>/approve/',
        LoanApprovalView.as_view(),
        name='loan-approve'
    ),

    path(
        '<int:pk>/disburse/',
        LoanDisbursementView.as_view(),
        name='loan-disburse'
    ),
]
