from django.urls import path
from .views import IndianLegalChatView

urlpatterns = [
    path('legal/', IndianLegalChatView.as_view(), name='indian-legal-chat'),
]

