from datetime import timedelta
from django.db.models import Sum, F, DecimalField, ExpressionWrapper
from django.utils import timezone
from .models import Sale, Expense, Product


def build_summary(days=30):
    since = timezone.now().date() - timedelta(days=days)
    sales = Sale.objects.filter(date__gte=since)
    expenses = Expense.objects.filter(date__gte=since)

    revenue = sales.aggregate(t=Sum("total"))["t"] or 0
    cogs = sales.aggregate(
        t=Sum(ExpressionWrapper(
            F("quantity") * F("product__cost_price"),
            output_field=DecimalField()))
    )["t"] or 0
    total_expenses = expenses.aggregate(t=Sum("amount"))["t"] or 0

    return {
        "period_days": days,
        "revenue": float(revenue),
        "cost_of_goods": float(cogs),
        "gross_profit": float(revenue - cogs),
        "expenses": float(total_expenses),
        "net_profit": float(revenue - cogs - total_expenses),
        "daily_sales": [
            {"date": str(r["date"]), "total": float(r["t"])}
            for r in sales.values("date").annotate(t=Sum("total")).order_by("date")
        ],
        "top_products": [
            {"name": r["product__name"], "revenue": float(r["rev"]), "qty": r["qty"]}
            for r in sales.values("product__name")
                .annotate(rev=Sum("total"), qty=Sum("quantity"))
                .order_by("-rev")[:5]
        ],
        "category_revenue": [
            {"category": r["product__category__name"], "revenue": float(r["rev"])}
            for r in sales.values("product__category__name").annotate(rev=Sum("total"))
        ],
        "expense_by_category": [
            {"category": r["category"], "amount": float(r["amt"])}
            for r in expenses.values("category").annotate(amt=Sum("amount"))
        ],
        "low_stock": list(
            Product.objects.filter(stock__lte=F("reorder_level"))
            .values("name", "stock", "reorder_level")
        ),
    }