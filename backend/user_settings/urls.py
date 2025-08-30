from django.urls import path
from . import views

urlpatterns = [
    path('profile/', views.ProfileSettingsView.as_view(), name='profile-settings'),
    path('notifications/', views.NotificationPreferencesView.as_view(), name='notification-preferences'),
    path('password/request-otp/', views.PasswordChangeRequestView.as_view(), name='password-change-request'),
    path('password/confirm/', views.PasswordChangeConfirmView.as_view(), name='password-change-confirm'),
    path('password/verify-otp/', views.PasswordVerifyOTPView.as_view(), name='password-verify-otp'),
    path('hearing-notifications/', views.HearingNotificationsView.as_view(), name='hearing-notifications'),
    path('hearing-notifications/create/', views.create_hearing_notification, name='create-hearing-notification'),
]
