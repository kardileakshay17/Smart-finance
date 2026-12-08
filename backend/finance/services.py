from datetime import timedelta
from django.db.models import Sum
from django.utils import timezone
from .models import Transaction


def build_summary(days=30):
    since = timezone.now().date() - timedelta(days=days)
    tx = Transaction.objects.filter(date__gte=since)

    income = tx.filter(type="income").aggregate(t=Sum("amount"))["t"] or 0
    expense = tx.filter(type="expense").aggregate(t=Sum("amount"))["t"] or 0
    savings = income - expense

    return {
        "period_days": days,
        "income": float(income),
        "expense": float(expense),
        "savings": float(savings),
        "savings_rate": round(float(savings) / float(income) * 100, 1) if income else 0,
        "daily_expense": [
            {"date": str(r["date"]), "total": float(r["t"])}
            for r in tx.filter(type="expense")
                .values("date").annotate(t=Sum("amount")).order_by("date")
        ],
        "expense_by_category": [
            {"category": r["category__name"], "amount": float(r["t"])}
            for r in tx.filter(type="expense")
                .values("category__name").annotate(t=Sum("amount")).order_by("-t")
        ],
        "income_by_category": [
            {"category": r["category__name"], "amount": float(r["t"])}
            for r in tx.filter(type="income")
                .values("category__name").annotate(t=Sum("amount")).order_by("-t")
        ],
        "recent": [
            {
                "title": r.title,
                "type": r.type,
                "category": r.category.name,
                "amount": float(r.amount),
                "date": str(r.date),
            }
            for r in tx.select_related("category").order_by("-date", "-id")[:5]
        ],
    }