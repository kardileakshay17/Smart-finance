from decimal import Decimal

from django.test import TestCase, override_settings
from django.urls import reverse

from .models import Category, Expense, Product, Sale


class ApiTests(TestCase):
    def test_summary_endpoint(self):
        response = self.client.get(reverse("summary"))
        self.assertEqual(response.status_code, 200)
        for key in ("revenue", "gross_profit", "net_profit", "daily_sales", "low_stock"):
            self.assertIn(key, response.json())

    def test_summary_rejects_invalid_days(self):
        response = self.client.get(reverse("summary"), {"days": "abc"})
        self.assertEqual(response.status_code, 400)

    def test_crud_and_calculated_sale_total(self):
        category = Category.objects.create(name="Grocery")
        product = Product.objects.create(
            name="Rice 1kg",
            category=category,
            price=Decimal("50.00"),
            cost_price=Decimal("40.00"),
        )

        response = self.client.post(
            reverse("sale-list"),
            {"product": product.id, "quantity": 3},
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 201)
        self.assertEqual(Decimal(response.json()["total"]), Decimal("150.00"))

        response = self.client.get(reverse("sale-detail", args=[Sale.objects.first().id]))
        self.assertEqual(response.status_code, 200)

        response = self.client.post(
            reverse("expense-list"),
            {"title": "Rent", "category": "Rent", "amount": "1000.00"},
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 201)
        self.assertEqual(Expense.objects.count(), 1)

    def test_ai_ask_requires_question(self):
        response = self.client.post(
            reverse("ai-ask"), {}, content_type="application/json"
        )
        self.assertEqual(response.status_code, 400)

    @override_settings(OPENAI_API_KEY=None)
    def test_ai_ask_without_api_key(self):
        response = self.client.post(
            reverse("ai-ask"),
            {"question": "How to increase profit?"},
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 503)
