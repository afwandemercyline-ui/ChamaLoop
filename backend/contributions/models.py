from django.db import models
from django.conf import settings
from chamas.models import Membership

#create your models here

class Contribution(models.Model):

    class ContributionType(models.TextChoices):
        REGULAR = 'REGULAR', 'Regular Savings'
        MERRY_GO_ROUND = 'MERRY_GO_ROUND', 'Merry-Go-Round'
        TABLE_BANKING = 'TABLE_BANKING', 'Table Banking'

    class PaymentMethod(models.TextChoices):
        CASH = 'CASH', 'Cash'
        MPESA = 'MPESA', 'M-Pesa'
        BANK = 'BANK', 'Bank Transfer'

    class Status(models.TextChoices):
        PENDING = 'PENDING', 'Pending'
        CONFIRMED = 'CONFIRMED', 'Confirmed'
        REJECTED = 'REJECTED', 'Rejected'

    membership = models.ForeignKey(
        Membership,
        on_delete=models.PROTECT,
        related_name='contributions'
    )

    amount = models.DecimalField(
        max_digits=12,
        decimal_places=2
    )

    contribution_type = models.CharField(
        max_length=20,
        choices=ContributionType.choices,
        default=ContributionType.REGULAR
    )

    payment_method = models.CharField(
        max_length=10,
        choices=PaymentMethod.choices,
        default=PaymentMethod.CASH
    )

    transaction_reference = models.CharField(
        max_length=100,
        blank=True
    )

    checkout_request_id = models.CharField(
    max_length=100,
    unique=True,
    null=True,
    blank=True
)

    payment_date = models.DateField()

    status = models.CharField(
        max_length=12,
        choices=Status.choices,
        default=Status.PENDING
    )

    recorded_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name='recorded_contributions'
    )

    created_at = models.DateTimeField(auto_now_add=True)

    notes = models.TextField(blank=True)

    def __str__(self):
        return f'{self.membership.user.username} - KES {self.amount}'
