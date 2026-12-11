
from django.db import models
from django.conf import settings
from chamas.models import Membership


class Loan(models.Model):

    class Status(models.TextChoices):
        PENDING = 'PENDING', 'Pending'
        APPROVED = 'APPROVED', 'Approved'
        REJECTED = 'REJECTED', 'Rejected'
        DISBURSED = 'DISBURSED', 'Disbursed'
        COMPLETED = 'COMPLETED', 'Completed'

    borrower = models.ForeignKey(
        Membership,
        on_delete=models.PROTECT,
        related_name='loans'
    )

    principal_amount = models.DecimalField(
        max_digits=12,
        decimal_places=2
    )

    interest_rate = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        help_text='Annual interest rate as a percentage'
    )

    repayment_period_months = models.PositiveIntegerField()

    purpose = models.TextField()

    status = models.CharField(
        max_length=12,
        choices=Status.choices,
        default=Status.PENDING
    )

    application_date = models.DateField(auto_now_add=True)

    approved_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name='approved_loans',
        blank=True,
        null=True
    )

    approval_date = models.DateField(
        blank=True,
        null=True
    )

    disbursement_date = models.DateField(
        blank=True,
        null=True
    )

    notes = models.TextField(blank=True)

    def __str__(self):
        return f'{self.borrower.user.username} - KES {self.principal_amount}'

    @property
    def total_repayment(self):
        interest = (
            self.principal_amount
            * self.interest_rate
            * self.repayment_period_months
        ) / (100 * 12)

        return self.principal_amount + interest
