
from django.contrib import admin
from .models import Chama, Membership


@admin.register(Chama)
class ChamaAdmin(admin.ModelAdmin):
    list_display = (
        'name',
        'operating_model',
        'contribution_amount',
        'loan_interest_rate',
        'is_active',
    )

    list_editable = ('loan_interest_rate',)

    search_fields = ('name',)


@admin.register(Membership)
class MembershipAdmin(admin.ModelAdmin):
    list_display = (
        'user',
        'chama',
        'role',
        'is_active',
    )

    list_filter = ('role', 'is_active')
    search_fields = ('user__username', 'chama__name')
