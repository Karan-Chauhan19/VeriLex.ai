from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    CaseViewSet, PartyViewSet, CaseDocumentViewSet, 
    CaseEventViewSet, CaseNoteViewSet
)

router = DefaultRouter()
router.register(r'cases', CaseViewSet, basename='case')
router.register(r'parties', PartyViewSet, basename='party')
router.register(r'documents', CaseDocumentViewSet, basename='casedocument')
router.register(r'events', CaseEventViewSet, basename='caseevent')
router.register(r'notes', CaseNoteViewSet, basename='casenote')

urlpatterns = [
    path('', include(router.urls)),
]
