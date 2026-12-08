from rest_framework import viewsets
from rest_framework.decorators import api_view
from rest_framework.response import Response

from .models import Category, Transaction, Budget
from .serializers import CategorySerializer, TransactionSerializer, BudgetSerializer
from .services import build_summary
from .ai import ask_ai, get_insights


class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all().order_by("name")
    serializer_class = CategorySerializer


class TransactionViewSet(viewsets.ModelViewSet):
    serializer_class = TransactionSerializer

    def get_queryset(self):
        qs = Transaction.objects.select_related("category").order_by("-date", "-id")
        kind = self.request.query_params.get("type")      # ?type=expense
        if kind in ("income", "expense"):
            qs = qs.filter(type=kind)
        limit = self.request.query_params.get("limit")    # ?limit=10
        if limit and limit.isdigit():
            qs = qs[: int(limit)]
        return qs


class BudgetViewSet(viewsets.ModelViewSet):
    queryset = Budget.objects.select_related("category")
    serializer_class = BudgetSerializer


@api_view(["GET"])
def summary(request):
    try:
        days = int(request.GET.get("days", 30))
    except ValueError:
        days = 30
    return Response(build_summary(days))


@api_view(["GET"])
def ai_insights(request):
    try:
        return Response({"insights": get_insights(build_summary())})
    except Exception as e:
        return Response({"error": str(e)}, status=500)


@api_view(["POST"])
def ai_ask(request):
    question = request.data.get("question", "").strip()
    if not question:
        return Response({"error": "question is required"}, status=400)
    try:
        return Response({"answer": ask_ai(build_summary(), question)})
    except Exception as e:
        return Response({"error": str(e)}, status=500)