import json
from django.conf import settings
from openai import OpenAI

SYSTEM = (
    "You are a finance analyst for a retail supermarket like D-Mart. "
    "Use only the data provided. Be specific with numbers (use Indian Rupees). "
    "Reply in short bullet points."
)

INSIGHT_PROMPT = (
    "Give: 1) 3 key insights, 2) 2 risks (low stock, high expenses, etc.), "
    "3) 3 actions to increase profit."
)


def ask_ai(summary: dict, question: str) -> str:
    client = OpenAI(
        api_key=settings.GROQ_API_KEY,
        base_url="https://api.groq.com/openai/v1",
    )
    response = client.chat.completions.create(
        model=settings.GROQ_MODEL,
        messages=[
            {"role": "system", "content": SYSTEM},
            {
                "role": "user",
                "content": f"Store data:\n{json.dumps(summary)}\n\nTask: {question}",
            },
        ],
        temperature=0.3,
    )
    return response.choices[0].message.content