
from django.db import models
from django.conf import settings


class Chama(models.Model):

    class OperatingModel(models.TextChoices):
        SAVINGS = 'SAVINGS', 'Ordinary Savings'
        MERRY_GO_ROUND = 'MERRY_GO_ROUND', 'Merry-Go-Round'
        TABLE_BANKING = 'TABLE_BANKING', 'Table Banking'
        COMBINED = 'COMBINED', 'Combined Model'

    name = models.CharField(max_length=150)

    description = models.TextField(blank=True)

    operating_model = models.CharField(
        max_length=20,
        choices=OperatingModel.choices,
        default=OperatingModel.SAVINGS
    )

    contribution_amount = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=0
    )

    loan_interest_rate = models.DecimalField(
    max_digits=5,
    decimal_places=2,
    default=0,
    help_text='Annual loan interest rate as a percentage'
   )

    contribution_frequency = models.CharField(
        max_length=20,
        default='MONTHLY'
    )

    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name='created_chamas'
    )

    created_at = models.DateTimeField(auto_now_add=True)

    is_active = models.BooleanField(default=True)

    def __str__(self):
        return self.name


class Membership(models.Model):

    class Role(models.TextChoices):
        CHAIRPERSON = 'CHAIRPERSON', 'Chairperson'
        TREASURER = 'TREASURER', 'Treasurer'
        SECRETARY = 'SECRETARY', 'Secretary'
        MEMBER = 'MEMBER', 'Member'

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name='memberships'
    )

    chama = models.ForeignKey(
        Chama,
        on_delete=models.PROTECT,
        related_name='memberships'
    )

    role = models.CharField(
        max_length=20,
        choices=Role.choices,
        default=Role.MEMBER
    )

    joined_at = models.DateTimeField(auto_now_add=True)

    is_active = models.BooleanField(default=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=['user', 'chama'],
                name='unique_user_per_chama'
            )
        ]

    def __str__(self):
        return f'{self.user.username} - {self.chama.name}'
