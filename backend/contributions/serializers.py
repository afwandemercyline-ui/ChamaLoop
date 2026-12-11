
from rest_framework import serializers
from .models import Contribution


class ContributionSerializer(serializers.ModelSerializer):

    chama_name = serializers.CharField(
        source='membership.chama.name',
        read_only=True
    )

    member_name = serializers.CharField(
        source='membership.user.username',
        read_only=True
    )

    class Meta:
        model = Contribution
        fields = [
            'id',
            'membership',
            'chama_name',
            'member_name',
            'amount',
            'contribution_type',
            'payment_method',
            'transaction_reference',
            'payment_date',
            'status',
            'recorded_by',
            'created_at',
            'notes'
        ]

        read_only_fields = [
            'id',
            'status',
            'recorded_by',
            'created_at'
        ]
