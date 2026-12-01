import random
from datetime import timedelta
from django.core.management.base import BaseCommand
from django.utils import timezone
from finance.models import Category, Product, Sale, Expense


class Command(BaseCommand):
    help = "Fill the database with D-Mart style sample data"

    def handle(self, *args, **kwargs):
        # Clear old sample data so you can run this more than once
        Sale.objects.all().delete()
        Expense.objects.all().delete()

        data = {
            "Grocery": [
                ("Basmati Rice 5kg", 450, 390),
                ("Toor Dal 1kg", 160, 135),
                ("Sugar 1kg", 48, 40),
            ],
            "Dairy": [
                ("Amul Milk 1L", 68, 62),
                ("Paneer 200g", 95, 78),
            ],
            "Snacks": [
                ("Lays Chips", 20, 15),
                ("Parle-G Biscuit", 10, 8),
            ],
            "Household": [
                ("Surf Excel 1kg", 230, 195),
                ("Dettol Soap", 42, 33),
            ],
        }

        products = []
        for cat_name, items in data.items():
            category, _ = Category.objects.get_or_create(name=cat_name)
            for name, price, cost in items:
                product, _ = Product.objects.get_or_create(
                    name=name,
                    defaults=dict(
                        category=category,
                        price=price,
                        cost_price=cost,
                        stock=random.randint(5, 200),
                    ),
                )
                products.append(product)

        today = timezone.now().date()
        for d in range(30):
            day = today - timedelta(days=d)
            for _ in range(random.randint(10, 25)):
                Sale.objects.create(
                    product=random.choice(products),
                    quantity=random.randint(1, 8),
                    date=day,
                )

        expenses = [
            ("Store Rent", "Rent", 120000),
            ("Staff Salary", "Salary", 180000),
            ("Electricity", "Utilities", 35000),
            ("Marketing", "Marketing", 15000),
        ]
        for title, category, amount in expenses:
            Expense.objects.create(
                title=title, category=category, amount=amount, date=today
            )

        self.stdout.write(self.style.SUCCESS("Sample data created!"))