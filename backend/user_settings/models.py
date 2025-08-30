from django.db import models
from django.contrib.auth.models import User
from django.utils import timezone
from datetime import timedelta

class UserSettings(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    
    # Profile Settings
    phone_number = models.CharField(max_length=15, blank=True, null=True)
    date_of_birth = models.DateField(blank=True, null=True)
    address = models.TextField(blank=True, null=True)
    profile_picture = models.ImageField(upload_to='profile_pics/', blank=True, null=True)
    professional_title = models.CharField(max_length=100, blank=True, null=True)
    law_firm = models.CharField(max_length=200, blank=True, null=True)
    
    # Notification Preferences
    email_notifications = models.BooleanField(default=True)
    push_notifications = models.BooleanField(default=True)
    hearing_reminders = models.BooleanField(default=True)
    case_updates = models.BooleanField(default=True)
    deadline_reminders = models.BooleanField(default=True)
    
    # Hearing Reminder Settings
    hearing_reminder_days = models.IntegerField(default=1, help_text="Days before hearing to send reminder")
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return f"Settings for {self.user.username}"
    
    class Meta:
        verbose_name_plural = "User Settings"

class HearingNotification(models.Model):
    case = models.ForeignKey('cases.Case', on_delete=models.CASCADE)
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    hearing_date = models.DateField()
    notification_sent = models.BooleanField(default=False)
    sent_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        unique_together = ['case', 'user', 'hearing_date']
        ordering = ['hearing_date']
    
    def __str__(self):
        return f"Hearing reminder for {self.case.case_number} on {self.hearing_date}"
    
    def should_send_notification(self):
        """Check if notification should be sent based on user settings"""
        if not self.notification_sent:
            user_settings = UserSettings.objects.get(user=self.user)
            if user_settings.hearing_reminders:
                days_before = user_settings.hearing_reminder_days
                notification_date = self.hearing_date - timedelta(days=days_before)
                return timezone.now().date() >= notification_date
        return False

class PasswordChangeOTP(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    otp = models.CharField(max_length=6)
    created_at = models.DateTimeField(auto_now_add=True)
    is_used = models.BooleanField(default=False)
    expires_at = models.DateTimeField()
    
    def __str__(self):
        return f"Password change OTP for {self.user.email}"
    
    def is_expired(self):
        return timezone.now() > self.expires_at
    
    def is_valid(self):
        return not self.is_used and not self.is_expired()
