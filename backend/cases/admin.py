from django.contrib import admin
from .models import Case, Party, CaseDocument, CaseEvent, CaseNote


@admin.register(Case)
class CaseAdmin(admin.ModelAdmin):
    list_display = ['case_number', 'title', 'case_type', 'status', 'priority', 'court_name', 'filing_date', 'assigned_attorney']
    list_filter = ['status', 'case_type', 'priority', 'filing_date', 'assigned_attorney']
    search_fields = ['case_number', 'title', 'court_name', 'case_number_court']
    date_hierarchy = 'filing_date'
    readonly_fields = ['case_number', 'created_at', 'updated_at']
    
    fieldsets = (
        ('Basic Information', {
            'fields': ('case_number', 'title', 'case_type', 'status', 'priority')
        }),
        ('Court Information', {
            'fields': ('court_name', 'court_location', 'case_number_court')
        }),
        ('Dates', {
            'fields': ('filing_date', 'next_hearing_date')
        }),
        ('Assignment', {
            'fields': ('assigned_attorney', 'created_by')
        }),
        ('Progress & Financial', {
            'fields': ('progress_percentage', 'billing_amount', 'payment_status')
        }),
        ('Content', {
            'fields': ('description', 'notes')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )


@admin.register(Party)
class PartyAdmin(admin.ModelAdmin):
    list_display = ['name', 'party_type', 'case', 'contact_person', 'phone', 'is_organization']
    list_filter = ['party_type', 'is_organization', 'case']
    search_fields = ['name', 'contact_person', 'case__title']


@admin.register(CaseDocument)
class CaseDocumentAdmin(admin.ModelAdmin):
    list_display = ['title', 'case', 'document_type', 'uploaded_by', 'uploaded_at']
    list_filter = ['document_type', 'uploaded_at', 'case']
    search_fields = ['title', 'case__title', 'uploaded_by__username']
    readonly_fields = ['uploaded_at']


@admin.register(CaseEvent)
class CaseEventAdmin(admin.ModelAdmin):
    list_display = ['title', 'case', 'event_type', 'date', 'is_completed', 'created_by']
    list_filter = ['event_type', 'is_completed', 'date', 'case']
    search_fields = ['title', 'case__title', 'created_by__username']
    readonly_fields = ['created_at']


@admin.register(CaseNote)
class CaseNoteAdmin(admin.ModelAdmin):
    list_display = ['title', 'case', 'created_by', 'created_at', 'is_private']
    list_filter = ['is_private', 'created_at', 'case']
    search_fields = ['title', 'content', 'case__title', 'created_by__username']
    readonly_fields = ['created_at', 'updated_at']
