from django.urls import path
from .views import analyze_document


urlpatterns = [
    path("instant/", analyze_document, name="instant-analysis"),
]


