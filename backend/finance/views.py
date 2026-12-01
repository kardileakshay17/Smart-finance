from rest_framework.decorators import api_view
from rest_framework.response import Response

from .services import build_summary
from .ai import ask_ai, INSIGHT_PROMPT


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
        return Response({"insights": ask_ai(build_summary(), INSIGHT_PROMPT)})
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