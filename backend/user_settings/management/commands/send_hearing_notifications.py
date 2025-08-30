from django.core.management.base import BaseCommand
from django.utils import timezone
from django.core.mail import send_mail
from django.conf import settings
from datetime import timedelta
from user_settings.models import HearingNotification, UserSettings

class Command(BaseCommand):
    help = 'Send hearing date notifications to users based on their preferences'

    def add_arguments(self, parser):
        parser.add_argument(
            '--dry-run',
            action='store_true',
            help='Show what would be sent without actually sending emails',
        )

    def handle(self, *args, **options):
        dry_run = options['dry_run']
        today = timezone.now().date()
        
        # Get all pending notifications that should be sent today
        pending_notifications = HearingNotification.objects.filter(
            notification_sent=False
        ).select_related('case', 'user', 'user__userprofile')
        
        notifications_to_send = []
        
        for notification in pending_notifications:
            try:
                user_settings = UserSettings.objects.get(user=notification.user)
                if user_settings.hearing_reminders:
                    days_before = user_settings.hearing_reminder_days
                    notification_date = notification.hearing_date - timedelta(days=days_before)
                    
                    if today >= notification_date:
                        notifications_to_send.append(notification)
            except UserSettings.DoesNotExist:
                # Skip if user has no settings
                continue
        
        if not notifications_to_send:
            self.stdout.write(
                self.style.SUCCESS('No hearing notifications to send today.')
            )
            return
        
        self.stdout.write(
            f'Found {len(notifications_to_send)} hearing notifications to send.'
        )
        
        sent_count = 0
        failed_count = 0
        
        for notification in notifications_to_send:
            try:
                if not dry_run:
                    # Send email notification
                    subject = f"Hearing Reminder: {notification.case.title}"
                    
                    message = f"""
                    Hello {notification.user.first_name or notification.user.username},
                    
                    This is a reminder about an upcoming court hearing:
                    
                    Case: {notification.case.case_number} - {notification.case.title}
                    Court: {notification.case.court_name}
                    Hearing Date: {notification.hearing_date.strftime('%B %d, %Y')}
                    Time: Please check your case details for specific time
                    
                    Please ensure you have all necessary documents and are prepared for the hearing.
                    
                    Best regards,
                    VeriLex.ai Team
                    """
                    
                    # Send email
                    send_mail(
                        subject=subject,
                        message=message,
                        from_email=settings.DEFAULT_FROM_EMAIL,
                        recipient_list=[notification.user.email],
                        fail_silently=False,
                    )
                    
                    # Mark notification as sent
                    notification.notification_sent = True
                    notification.sent_at = timezone.now()
                    notification.save()
                    
                    sent_count += 1
                    
                    self.stdout.write(
                        f'✓ Sent notification for case {notification.case.case_number} to {notification.user.email}'
                    )
                else:
                    # Dry run - just show what would be sent
                    self.stdout.write(
                        f'Would send notification for case {notification.case.case_number} to {notification.user.email}'
                    )
                    sent_count += 1
                    
            except Exception as e:
                failed_count += 1
                self.stdout.write(
                    self.style.ERROR(
                        f'✗ Failed to send notification for case {notification.case.case_number}: {str(e)}'
                    )
                )
        
        if dry_run:
            self.stdout.write(
                self.style.SUCCESS(
                    f'Dry run completed. Would send {sent_count} notifications.'
                )
            )
        else:
            self.stdout.write(
                self.style.SUCCESS(
                    f'Successfully sent {sent_count} notifications. Failed: {failed_count}'
                )
            )
