import random
from datetime import timedelta
from django.core.management.base import BaseCommand
from django.utils import timezone
from finance.models import Category, Transaction, Budget


class Command(BaseCommand):
    help = "Fill the database with sample personal finance data"

    def handle(self, *args, **kwargs):
        random.seed(42)  # same data every time you run it

        # Clear old sample data so you can run this more than once
        Transaction.objects.all().delete()
        Budget.objects.all().delete()

        # ---- Categories ----
        names = [
            "Salary", "Freelance",                                   # income
            "Rent", "Food", "Travel", "Shopping",                    # expense
            "Bills", "Entertainment", "Health",
        ]
        cat = {n: Category.objects.get_or_create(name=n)[0] for n in names}

        # ---- Monthly budgets (expense categories only) ----
        budgets = {
            "Rent": 15000,
            "Food": 6000,
            "Travel": 3000,
            "Shopping": 4000,
            "Bills": 3000,
            "Entertainment": 2000,
            "Health": 2000,
        }
        for name, limit in budgets.items():
            Budget.objects.create(
                category=cat[name], monthly_limit=limit, alert_percent=80
            )

        today = timezone.now().date()

        def add(title, kind, category, amount, date):
            if date <= today:  # never create future transactions
                Transaction.objects.create(
                    title=title, type=kind, category=cat[category],
                    amount=amount, date=date,
                )

        # ---- Fixed monthly items: this month and last month ----
        this_month = today.replace(day=1)
        last_month = (this_month - timedelta(days=1)).replace(day=1)
        for start in (last_month, this_month):
            add("Monthly Salary", "income", "Salary", 60000, start)
            add("House Rent", "expense", "Rent", 15000, start.replace(day=2))
            add("Electricity Bill", "expense", "Bills", 1800, start.replace(day=3))
            add("Internet Bill", "expense", "Bills", 700, start.replace(day=3))
            add("Freelance Project", "income", "Freelance", 8000, start.replace(day=10))

        # ---- Daily random spending for the last 60 days ----
        food = ["Groceries", "Lunch", "Dinner", "Snacks", "Tea and Coffee"]
        travel = ["Auto Rickshaw", "Bus Pass", "Fuel", "Metro Ride"]
        shopping = ["Clothes", "Shoes", "Online Order", "Gadget Accessory"]
        fun = ["Movie Ticket", "OTT Subscription", "Weekend Outing"]
        health = ["Medicines", "Doctor Visit", "Gym Fee"]

        for d in range(60):
            day = today - timedelta(days=d)
            if random.random() < 0.9:
                add(random.choice(food), "expense", "Food", random.randint(100, 350), day)
            if random.random() < 0.5:
                add(random.choice(travel), "expense", "Travel", random.randint(50, 300), day)
            if random.random() < 0.15:
                add(random.choice(shopping), "expense", "Shopping", random.randint(500, 2500), day)
            if random.random() < 0.15:
                add(random.choice(fun), "expense", "Entertainment", random.randint(200, 800), day)
            if random.random() < 0.05:
                add(random.choice(health), "expense", "Health", random.randint(200, 1500), day)

        total = Transaction.objects.count()
        self.stdout.write(self.style.SUCCESS(f"Sample data created! {total} transactions."))