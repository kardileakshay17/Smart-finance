# Smart Finance API

Django REST API for supermarket (D-Mart style) finance analytics. It exposes CRUD
endpoints for categories, products, sales and expenses, a financial summary, and
AI-powered insights built on top of the existing `finance.services` and `finance.ai`
modules.

## Setup

```bash
cd backend
venv\Scripts\activate
pip install django djangorestframework django-cors-headers python-dotenv openai
python manage.py migrate
python manage.py seed          # optional: load sample data
python manage.py runserver
```

The API is then available at **http://127.0.0.1:8000/api/** (browsable API included).
CORS is enabled for `http://localhost:5173` (edit `CORS_ALLOWED_ORIGINS` in
`config/settings.py` to change it).

AI endpoints require `OPENAI_API_KEY` in `backend/.env` (and optionally
`OPENAI_MODEL`, default `gpt-4o-mini`). Never commit this file.

## Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| GET / POST | `/api/categories/` | List / create categories |
| GET / PUT / PATCH / DELETE | `/api/categories/<id>/` | Retrieve / update / delete a category |
| GET / POST | `/api/products/` | List / create products |
| GET / PUT / PATCH / DELETE | `/api/products/<id>/` | Retrieve / update / delete a product |
| GET / POST | `/api/sales/` | List / create sales (`total` is calculated automatically) |
| GET / PUT / PATCH / DELETE | `/api/sales/<id>/` | Retrieve / update / delete a sale |
| GET / POST | `/api/expenses/` | List / create expenses |
| GET / PUT / PATCH / DELETE | `/api/expenses/<id>/` | Retrieve / update / delete an expense |
| GET | `/api/summary/?days=30` | Revenue, costs, profit, daily sales, top products, low stock, etc. |
| POST | `/api/ai/insights/` | AI insights / risks / actions (body: `{"days": 30}`) |
| POST | `/api/ai/ask/` | Ask a custom question (body: `{"question": "...", "days": 30}`) |

`days` must be an integer from 1 to 365 and defaults to 30.

## Examples

```bash
curl http://127.0.0.1:8000/api/summary/?days=7

curl -X POST http://127.0.0.1:8000/api/sales/ \
  -H "Content-Type: application/json" \
  -d '{"product": 1, "quantity": 3, "date": "2026-11-29"}'

curl -X POST http://127.0.0.1:8000/api/ai/insights/ \
  -H "Content-Type: application/json" -d '{"days": 30}'

curl -X POST http://127.0.0.1:8000/api/ai/ask/ \
  -H "Content-Type: application/json" \
  -d '{"question": "Which products should I discount?", "days": 30}'
```

## Example frontend usage (React/fetch)

```js
const res = await fetch("http://127.0.0.1:8000/api/summary/?days=30");
const summary = await res.json();

const ai = await fetch("http://127.0.0.1:8000/api/ai/ask/", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ question: "How can I increase profit?" }),
});
const { answer } = await ai.json();
```
