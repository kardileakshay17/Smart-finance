from django.db import models
from django.utils import timezone


class Category(models.Model):
    # Food, Rent, Salary, Travel, etc.
    name = models.CharField(max_length=100)

    class Meta:
        verbose_name_plural = "categories"

    def __str__(self):
        return self.name


class Transaction(models.Model):
    TYPE_CHOICES = [
        ("income", "Income"),
        ("expense", "Expense"),
    ]

    title = models.CharField(max_length=150)
    type = models.CharField(max_length=10, choices=TYPE_CHOICES)
    category = models.ForeignKey(Category, on_delete=models.CASCADE)
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    date = models.DateField(default=timezone.now)
    note = models.CharField(max_length=255, blank=True)

    def __str__(self):
        return f"{self.title} ({self.type}) - {self.amount}"


class Budget(models.Model):
    # Monthly spending limit for one category
    category = models.OneToOneField(Category, on_delete=models.CASCADE)
    monthly_limit = models.DecimalField(max_digits=12, decimal_places=2)
    # Alert when spending reaches this percent of the limit
    alert_percent = models.PositiveIntegerField(default=80)

    def __str__(self):
        return f"{self.category.name}: {self.monthly_limit}"