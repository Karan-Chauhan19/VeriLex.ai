from django.db import models
from django.contrib.auth.models import User
from django.utils import timezone
import uuid


class Case(models.Model):
    CASE_TYPES = [
        ('civil', 'Civil'),
        ('criminal', 'Criminal'),
        ('corporate', 'Corporate'),
        ('family', 'Family'),
        ('property', 'Property'),
        ('contract', 'Contract'),
        ('employment', 'Employment'),
        ('intellectual_property', 'Intellectual Property'),
        ('tax', 'Tax'),
        ('other', 'Other'),
    ]
    
    STATUS_CHOICES = [
        ('active', 'Active'),
        ('pending', 'Pending'),
        ('closed', 'Closed'),
        ('on_hold', 'On Hold'),
        ('settled', 'Settled'),
        ('dismissed', 'Dismissed'),
    ]
    
    PRIORITY_CHOICES = [
        ('high', 'High'),
        ('medium', 'Medium'),
        ('low', 'Low'),
    ]
    
    # Basic Information
    case_number = models.CharField(max_length=50, unique=True, default=uuid.uuid4)
    title = models.CharField(max_length=200)
    case_type = models.CharField(max_length=50, choices=CASE_TYPES)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='active')
    priority = models.CharField(max_length=10, choices=PRIORITY_CHOICES, default='medium')
    
    # Court Information
    court_name = models.CharField(max_length=200)
    court_location = models.CharField(max_length=200)
    case_number_court = models.CharField(max_length=100, blank=True)
    
    # Dates
    filing_date = models.DateField()
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    next_hearing_date = models.DateField(null=True, blank=True)
    
    # Assignment
    assigned_attorney = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='assigned_cases')
    created_by = models.ForeignKey(User, on_delete=models.CASCADE, related_name='created_cases')
    
    # Progress
    progress_percentage = models.IntegerField(default=0, help_text="Progress percentage (0-100)")
    
    # Financial
    billing_amount = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    payment_status = models.CharField(max_length=20, choices=[
        ('pending', 'Pending'),
        ('partial', 'Partial'),
        ('paid', 'Paid'),
    ], default='pending')
    
    # Description
    description = models.TextField(blank=True)
    notes = models.TextField(blank=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.case_number} - {self.title}"
    
    def save(self, *args, **kwargs):
        if not self.case_number:
            self.case_number = f"CASE-{uuid.uuid4().hex[:8].upper()}"
        super().save(*args, **kwargs)


class Party(models.Model):
    PARTY_TYPES = [
        ('plaintiff', 'Plaintiff'),
        ('defendant', 'Defendant'),
        ('witness', 'Witness'),
        ('third_party', 'Third Party'),
    ]
    
    case = models.ForeignKey(Case, on_delete=models.CASCADE, related_name='parties')
    name = models.CharField(max_length=200)
    party_type = models.CharField(max_length=20, choices=PARTY_TYPES)
    contact_person = models.CharField(max_length=100, blank=True)
    phone = models.CharField(max_length=20, blank=True)
    email = models.EmailField(blank=True)
    address = models.TextField(blank=True)
    is_organization = models.BooleanField(default=False)
    organization_type = models.CharField(max_length=50, blank=True)
    
    class Meta:
        ordering = ['party_type', 'name']
    
    def __str__(self):
        return f"{self.get_party_type_display()}: {self.name}"


class CaseDocument(models.Model):
    DOCUMENT_TYPES = [
        ('pleading', 'Pleading'),
        ('evidence', 'Evidence'),
        ('contract', 'Contract'),
        ('order', 'Court Order'),
        ('correspondence', 'Correspondence'),
        ('other', 'Other'),
    ]
    
    case = models.ForeignKey(Case, on_delete=models.CASCADE, related_name='documents')
    title = models.CharField(max_length=200)
    document_type = models.CharField(max_length=20, choices=DOCUMENT_TYPES)
    file = models.FileField(upload_to='case_documents/')
    uploaded_by = models.ForeignKey(User, on_delete=models.CASCADE)
    uploaded_at = models.DateTimeField(auto_now_add=True)
    description = models.TextField(blank=True)
    
    class Meta:
        ordering = ['-uploaded_at']
    
    def __str__(self):
        return f"{self.case.case_number} - {self.title}"


class CaseEvent(models.Model):
    EVENT_TYPES = [
        ('hearing', 'Court Hearing'),
        ('filing', 'Document Filing'),
        ('deadline', 'Deadline'),
        ('meeting', 'Client Meeting'),
        ('correspondence', 'Correspondence'),
        ('other', 'Other'),
    ]
    
    case = models.ForeignKey(Case, on_delete=models.CASCADE, related_name='events')
    title = models.CharField(max_length=200)
    event_type = models.CharField(max_length=20, choices=EVENT_TYPES)
    date = models.DateTimeField()
    description = models.TextField(blank=True)
    location = models.CharField(max_length=200, blank=True)
    created_by = models.ForeignKey(User, on_delete=models.CASCADE)
    created_at = models.DateTimeField(auto_now_add=True)
    is_completed = models.BooleanField(default=False)
    
    class Meta:
        ordering = ['date']
    
    def __str__(self):
        return f"{self.case.case_number} - {self.title}"


class CaseNote(models.Model):
    case = models.ForeignKey(Case, on_delete=models.CASCADE, related_name='case_notes')
    title = models.CharField(max_length=200)
    content = models.TextField()
    created_by = models.ForeignKey(User, on_delete=models.CASCADE)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    is_private = models.BooleanField(default=False)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.case.case_number} - {self.title}"
