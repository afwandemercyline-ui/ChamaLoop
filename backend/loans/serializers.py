
from rest_framework import serializers
from .models import Loan


class LoanSerializer(serializers.ModelSerializer):

    borrower_name = serializers.CharField(
        source='borrower.user.username',
        read_only=True
    )

    chama_name = serializers.CharField(
        source='borrower.chama.name',
        read_only=True
    )

    total_repayment = serializers.DecimalField(
        max_digits=12,
        decimal_places=2,
        read_only=True
    )

    class Meta:
        model = Loan
        fields = [
            'id',
            'borrower',
            'borrower_name',
            'chama_name',
            'principal_amount',
            'interest_rate',
            'repayment_period_months',
            'purpose',
            'status',
            'application_date',
            'approved_by',
            'approval_date',
            'disbursement_date',
            'total_repayment',
            'notes',
        ]

        read_only_fields = [
            'id',
            'status',
            'application_date',
            'approved_by',
            'approval_date',
            'disbursement_date',
            'total_repayment',
            'interest_rate',

        ]
