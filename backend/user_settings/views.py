from django.shortcuts import render
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from django.contrib.auth.models import User
from django.utils import timezone
from django.core.mail import send_mail
from django.conf import settings
from django.db import transaction
import random
import string
from datetime import timedelta

from .models import UserSettings, HearingNotification, PasswordChangeOTP
from .serializers import (
    UserProfileSerializer, NotificationPreferencesSerializer,
    PasswordChangeRequestSerializer, PasswordChangeOTPSerializer,
    HearingNotificationSerializer
)

# Create your views here.

class ProfileSettingsView(APIView):
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        """Get user profile settings"""
        try:
            user_settings = UserSettings.objects.get(user=request.user)
            serializer = UserProfileSerializer(user_settings)
            return Response(serializer.data)
        except UserSettings.DoesNotExist:
            # Create default settings if they don't exist
            user_settings = UserSettings.objects.create(user=request.user)
            serializer = UserProfileSerializer(user_settings)
            return Response(serializer.data)
    
    def put(self, request):
        """Update user profile settings"""
        try:
            user_settings = UserSettings.objects.get(user=request.user)
        except UserSettings.DoesNotExist:
            user_settings = UserSettings.objects.create(user=request.user)
        
        serializer = UserProfileSerializer(user_settings, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class NotificationPreferencesView(APIView):
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        """Get notification preferences"""
        try:
            user_settings = UserSettings.objects.get(user=request.user)
        except UserSettings.DoesNotExist:
            user_settings = UserSettings.objects.create(user=request.user)
        
        serializer = NotificationPreferencesSerializer(user_settings)
        return Response(serializer.data)
    
    def put(self, request):
        """Update notification preferences"""
        try:
            user_settings = UserSettings.objects.get(user=request.user)
        except UserSettings.DoesNotExist:
            user_settings = UserSettings.objects.create(user=request.user)
        
        serializer = NotificationPreferencesSerializer(user_settings, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class PasswordChangeRequestView(APIView):
    permission_classes = [AllowAny]
    def post(self, request):
        """Request password change OTP"""
        serializer = PasswordChangeRequestSerializer(data=request.data)
        if serializer.is_valid():
            email = serializer.validated_data['email']
            try:
                user = User.objects.get(email=email)
                
                # Generate OTP
                otp = ''.join(random.choices(string.digits, k=6))
                expires_at = timezone.now() + timedelta(minutes=10)
                
                # Delete any existing OTPs for this user
                PasswordChangeOTP.objects.filter(user=user).delete()
                
                # Create new OTP
                PasswordChangeOTP.objects.create(
                    user=user,
                    otp=otp,
                    expires_at=expires_at
                )
                
                # Send email with OTP
                subject = "Password Change Request - VeriLex.ai"
                message = f"""
                Hello {user.first_name or user.username},
                
                You have requested to change your password. Please use the following OTP:
                
                {otp}
                
                This OTP will expire in 10 minutes.
                
                If you didn't request this change, please ignore this email.
                
                Best regards,
                VeriLex.ai Team
                """
                
                try:
                    send_mail(
                        subject=subject,
                        message=message,
                        from_email=settings.DEFAULT_FROM_EMAIL,
                        recipient_list=[email],
                        fail_silently=False,
                    )
                    return Response({
                        'message': 'OTP sent successfully to your email address.'
                    }, status=status.HTTP_200_OK)
                except Exception as e:
                    return Response({
                        'error': 'Failed to send email. Please try again.'
                    }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
                    
            except User.DoesNotExist:
                return Response({
                    'error': 'No user found with this email address.'
                }, status=status.HTTP_404_NOT_FOUND)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class PasswordChangeConfirmView(APIView):
    permission_classes = [AllowAny]
    def post(self, request):
        """Confirm password change with OTP"""
        serializer = PasswordChangeOTPSerializer(data=request.data)
        if serializer.is_valid():
            email = serializer.validated_data['email']
            otp = serializer.validated_data['otp']
            new_password = serializer.validated_data['new_password']
            
            try:
                user = User.objects.get(email=email)
                otp_obj = PasswordChangeOTP.objects.filter(
                    user=user,
                    otp=otp,
                    is_used=False
                ).first()
                
                if not otp_obj:
                    return Response({
                        'error': 'Invalid OTP.'
                    }, status=status.HTTP_400_BAD_REQUEST)
                
                if otp_obj.is_expired():
                    return Response({
                        'error': 'OTP has expired. Please request a new one.'
                    }, status=status.HTTP_400_BAD_REQUEST)
                
                # Change password
                user.set_password(new_password)
                user.save()
                
                # Mark OTP as used
                otp_obj.is_used = True
                otp_obj.save()
                
                return Response({
                    'message': 'Password changed successfully.'
                }, status=status.HTTP_200_OK)
                
            except User.DoesNotExist:
                return Response({
                    'error': 'No user found with this email address.'
                }, status=status.HTTP_404_NOT_FOUND)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class PasswordVerifyOTPView(APIView):
    permission_classes = [AllowAny]
    def post(self, request):
        """Verify OTP without changing password."""
        email = request.data.get('email')
        otp = request.data.get('otp')
        if not email or not otp:
            return Response({'error': 'Email and OTP are required.'}, status=status.HTTP_400_BAD_REQUEST)
        if not isinstance(otp, str) or len(otp) != 6 or not otp.isdigit():
            return Response({'error': 'OTP must be a 6-digit number.'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            return Response({'error': 'No user found with this email address.'}, status=status.HTTP_404_NOT_FOUND)

        otp_obj = PasswordChangeOTP.objects.filter(user=user, otp=otp, is_used=False).first()
        if not otp_obj:
            return Response({'error': 'Invalid OTP.'}, status=status.HTTP_400_BAD_REQUEST)
        if otp_obj.is_expired():
            return Response({'error': 'OTP has expired. Please request a new one.'}, status=status.HTTP_400_BAD_REQUEST)

        return Response({'message': 'OTP is valid.'}, status=status.HTTP_200_OK)

class HearingNotificationsView(APIView):
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        """Get user's hearing notifications"""
        notifications = HearingNotification.objects.filter(user=request.user)
        serializer = HearingNotificationSerializer(notifications, many=True)
        return Response(serializer.data)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_hearing_notification(request):
    """Create a hearing notification for a case"""
    case_id = request.data.get('case_id')
    hearing_date = request.data.get('hearing_date')
    
    if not case_id or not hearing_date:
        return Response({
            'error': 'Case ID and hearing date are required.'
        }, status=status.HTTP_400_BAD_REQUEST)
    
    try:
        from cases.models import Case
        case = Case.objects.get(id=case_id)
        
        # Create notification for assigned attorney and case creator
        users_to_notify = [case.assigned_attorney, case.created_by]
        
        for user in users_to_notify:
            if user and user != request.user:  # Don't create notification for current user
                HearingNotification.objects.get_or_create(
                    case=case,
                    user=user,
                    hearing_date=hearing_date
                )
        
        return Response({
            'message': 'Hearing notifications created successfully.'
        }, status=status.HTTP_201_CREATED)
        
    except Case.DoesNotExist:
        return Response({
            'error': 'Case not found.'
        }, status=status.HTTP_404_NOT_FOUND)
