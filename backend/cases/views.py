from rest_framework import viewsets, status, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django_filters.rest_framework import DjangoFilterBackend
from django.db.models import Count, Q
from django.utils import timezone
from datetime import datetime, timedelta

from .models import Case, Party, CaseDocument, CaseEvent, CaseNote
from .serializers import (
    CaseSerializer, CaseListSerializer, CaseCreateSerializer,
    PartySerializer, CaseDocumentSerializer, CaseEventSerializer, CaseNoteSerializer
)


class CaseViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['status', 'case_type', 'priority', 'assigned_attorney']
    search_fields = ['case_number', 'title', 'court_name', 'case_number_court']
    ordering_fields = ['created_at', 'filing_date', 'next_hearing_date', 'title']
    ordering = ['-created_at']

    def get_queryset(self):
        user = self.request.user
        # Only show cases the user owns or is assigned to
        return Case.objects.filter(
            Q(created_by=user) | Q(assigned_attorney=user)
        ).distinct()

    def get_serializer_class(self):
        if self.action == 'create':
            return CaseCreateSerializer
        elif self.action == 'list':
            return CaseListSerializer
        return CaseSerializer

    @action(detail=False, methods=['get'])
    def dashboard_stats(self, request):
        """Get dashboard statistics for cases"""
        user = request.user
        user_cases = Case.objects.filter(Q(created_by=user) | Q(assigned_attorney=user)).distinct()

        total_cases = user_cases.count()
        active_cases = user_cases.filter(status='active').count()
        pending_cases = user_cases.filter(status='pending').count()
        closed_cases = user_cases.filter(status='closed').count()
        
        # Cases by type
        cases_by_type = user_cases.values('case_type').annotate(count=Count('id'))
        
        # Cases by status
        cases_by_status = user_cases.values('status').annotate(count=Count('id'))
        
        # Upcoming deadlines (next 7 days)
        upcoming_deadlines = user_cases.filter(
            next_hearing_date__gte=timezone.now().date(),
            next_hearing_date__lte=timezone.now().date() + timedelta(days=7)
        ).count()
        
        # Recent cases (last 30 days)
        recent_cases = user_cases.filter(
            created_at__gte=timezone.now() - timedelta(days=30)
        ).count()
        
        return Response({
            'total_cases': total_cases,
            'active_cases': active_cases,
            'pending_cases': pending_cases,
            'closed_cases': closed_cases,
            'cases_by_type': cases_by_type,
            'cases_by_status': cases_by_status,
            'upcoming_deadlines': upcoming_deadlines,
            'recent_cases': recent_cases,
        })

    @action(detail=False, methods=['get'])
    def search(self, request):
        """Advanced search for cases"""
        query = request.query_params.get('q', '')
        case_type = request.query_params.get('case_type', '')
        status = request.query_params.get('status', '')
        priority = request.query_params.get('priority', '')
        
        queryset = self.get_queryset()
        
        if query:
            queryset = queryset.filter(
                Q(case_number__icontains=query) |
                Q(title__icontains=query) |
                Q(court_name__icontains=query) |
                Q(case_number_court__icontains=query) |
                Q(description__icontains=query)
            )
        
        if case_type:
            queryset = queryset.filter(case_type=case_type)
        
        if status:
            queryset = queryset.filter(status=status)
        
        if priority:
            queryset = queryset.filter(priority=priority)
        
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['post'])
    def update_status(self, request, pk=None):
        """Update case status"""
        case = self.get_object()
        new_status = request.data.get('status')
        
        if new_status in dict(Case.STATUS_CHOICES):
            case.status = new_status
            case.save()
            serializer = self.get_serializer(case)
            return Response(serializer.data)
        
        return Response(
            {'error': 'Invalid status'}, 
            status=status.HTTP_400_BAD_REQUEST
        )

    @action(detail=True, methods=['post'])
    def update_progress(self, request, pk=None):
        """Update case progress percentage"""
        case = self.get_object()
        progress = request.data.get('progress_percentage')
        
        if progress is not None and 0 <= progress <= 100:
            case.progress_percentage = progress
            case.save()
            serializer = self.get_serializer(case)
            return Response(serializer.data)
        
        return Response(
            {'error': 'Progress must be between 0 and 100'}, 
            status=status.HTTP_400_BAD_REQUEST
        )


class PartyViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    serializer_class = PartySerializer
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['case', 'party_type', 'is_organization']

    def get_queryset(self):
        user = self.request.user
        return Party.objects.filter(
            Q(case__created_by=user) | Q(case__assigned_attorney=user)
        ).distinct()


class CaseDocumentViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    serializer_class = CaseDocumentSerializer
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['case', 'document_type']

    def get_queryset(self):
        user = self.request.user
        return CaseDocument.objects.filter(
            Q(case__created_by=user) | Q(case__assigned_attorney=user)
        ).distinct()

    def perform_create(self, serializer):
        serializer.save(uploaded_by=self.request.user)


class CaseEventViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    serializer_class = CaseEventSerializer
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['case', 'event_type', 'is_completed']

    def get_queryset(self):
        user = self.request.user
        return CaseEvent.objects.filter(
            Q(case__created_by=user) | Q(case__assigned_attorney=user)
        ).distinct()

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)

    @action(detail=True, methods=['post'])
    def mark_completed(self, request, pk=None):
        """Mark event as completed"""
        event = self.get_object()
        event.is_completed = True
        event.save()
        serializer = self.get_serializer(event)
        return Response(serializer.data)


class CaseNoteViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    serializer_class = CaseNoteSerializer
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['case', 'is_private']

    def get_queryset(self):
        user = self.request.user
        return CaseNote.objects.filter(
            Q(case__created_by=user) | Q(case__assigned_attorney=user)
        ).distinct()

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)
