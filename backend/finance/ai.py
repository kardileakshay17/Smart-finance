import json
from django.conf import settings
from openai import OpenAI

SYSTEM = (
    "You are a personal finance coach for an Indian user. "
    "Use ONLY the data provided and never invent numbers. "
    "All amounts are in Indian Rupees (₹). "
    "Be specific, practical and friendly."
)

# Kept under this name so existing imports keep working
INSIGHT_PROMPT = """
Analyse the user's finances and reply with ONLY valid JSON (no markdown, no extra text) in exactly this shape:
{
  "monthly_summary": "2-3 sentences covering income, expenses, savings and savings rate",
  "overspending": [
    {"category": "category name", "detail": "what is wrong, with numbers"}
  ],
  "saving_tips": [
    "specific tip with an estimated monthly saving in rupees"
  ],
  "financial_health": "Good, Fair or Poor"
}
Rules:
- "overspending": use the budgets data. Include categories with status "warning" or "exceeded". Use an empty list if none.
- "saving_tips": give exactly 3 tips, based on the biggest expense categories.
- Only use numbers that appear in the data.
"""


def _client():
    return OpenAI(
        api_key=settings.GROQ_API_KEY,
        base_url="https://api.groq.com/openai/v1",
    )


def ask_ai(summary: dict, question: str) -> str:
    """Free-text answer to any question about the user's finances."""
    response = _client().chat.completions.create(
        model=settings.GROQ_MODEL,
        messages=[
            {"role": "system", "content": SYSTEM},
            {
                "role": "user",
                "content": f"User finance data:\n{json.dumps(summary)}\n\nQuestion: {question}",
            },
        ],
        temperature=0.3,
    )
    return response.choices[0].message.content


def _parse_json(text: str) -> dict:
    """Pull a JSON object out of the model reply, even if it adds extra text."""
    start, end = text.find("{"), text.rfind("}")
    if start == -1 or end == -1:
        raise ValueError("No JSON found")
    return json.loads(text[start:end + 1])


def get_insights(summary: dict) -> dict:
    """Structured insights: monthly summary, overspending, saving tips."""
    text = ask_ai(summary, INSIGHT_PROMPT)
    try:
        return _parse_json(text)
    except (ValueError, json.JSONDecodeError):
        # Fallback so the app never crashes if the model replies badly
        return {
            "monthly_summary": text,
            "overspending": [],
            "saving_tips": [],
            "financial_health": "Unknown",
        }