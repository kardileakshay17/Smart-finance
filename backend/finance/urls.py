from django.urls import path
from . import views

urlpatterns = [
    path("summary/", views.summary),
    path("ai/insights/", views.ai_insights),
    path("ai/ask/", views.ai_ask),
]