
from rest_framework import serializers
from .models import Chama, Membership


class ChamaSerializer(serializers.ModelSerializer):
    created_by_name = serializers.CharField(
        source='created_by.username',
        read_only=True
    )

    class Meta:
        model = Chama
        fields = [
            'id', 'name', 'description', 'operating_model',
            'contribution_amount', 'contribution_frequency',
            'created_by', 'created_by_name', 'created_at', 'is_active'
        ]
        read_only_fields = [
            'id', 'created_by', 'created_by_name', 'created_at'
        ]


class MembershipSerializer(serializers.ModelSerializer):
    chama_name = serializers.CharField(
        source='chama.name',
        read_only=True
    )

    username = serializers.CharField(
        source='user.username',
        read_only=True
    )

    email = serializers.EmailField(
        source='user.email',
        read_only=True
    )

    class Meta:
        model = Membership
        fields = [
            'id', 'user', 'username', 'email', 'chama', 'chama_name',
            'role', 'joined_at', 'is_active'
        ]
        read_only_fields = [
            'id', 'user', 'username', 'email', 'joined_at'
        ]


# Serializer for adding an existing ChamaLoop user
class AddMemberSerializer(serializers.Serializer):

    email = serializers.EmailField()

    role = serializers.ChoiceField(
        choices=Membership.Role.choices,
        default=Membership.Role.MEMBER
    )
