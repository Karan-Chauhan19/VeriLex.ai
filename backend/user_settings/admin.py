from django.contrib import admin
from .models import UserSettings, HearingNotification, PasswordChangeOTP

@admin.register(UserSettings)
class UserSettingsAdmin(admin.ModelAdmin):
    list_display = ['user', 'phone_number', 'professional_title', 'law_firm', 'hearing_reminders']
    list_filter = ['hearing_reminders', 'email_notifications', 'push_notifications']
    search_fields = ['user__username', 'user__email', 'user__first_name', 'user__last_name']
    readonly_fields = ['created_at', 'updated_at']

@admin.register(HearingNotification)
class HearingNotificationAdmin(admin.ModelAdmin):
    list_display = ['case', 'user', 'hearing_date', 'notification_sent', 'sent_at']
    list_filter = ['notification_sent', 'hearing_date']
    search_fields = ['case__case_number', 'case__title', 'user__username']
    readonly_fields = ['created_at']

@admin.register(PasswordChangeOTP)
class PasswordChangeOTPAdmin(admin.ModelAdmin):
    list_display = ['user', 'otp', 'created_at', 'expires_at', 'is_used']
    list_filter = ['is_used', 'created_at']
    search_fields = ['user__username', 'user__email']
    readonly_fields = ['created_at']
