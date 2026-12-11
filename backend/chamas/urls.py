
from django.urls import path

from .views import (
    ChamaListCreateView,
    MembershipListView,
    AddMemberView,
    DeleteChamaView
)

urlpatterns = [
    path('', ChamaListCreateView.as_view(), name='chama-list-create'),

    path('members/', MembershipListView.as_view(), name='chama-members'),

    path('add-member/', AddMemberView.as_view(), name='add-member'),

    path(
        '<int:chama_id>/delete/',
        DeleteChamaView.as_view(),
        name='delete-chama'
    ),
]
