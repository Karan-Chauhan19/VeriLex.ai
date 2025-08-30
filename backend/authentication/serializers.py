from rest_framework import serializers
from django.contrib.auth.models import User
from django.contrib.auth import authenticate
from .models import UserProfile, PasswordResetOTP

class UserRegistrationSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)
    confirm_password = serializers.CharField(write_only=True)
    email = serializers.EmailField(required=True)
    
    class Meta:
        model = User
        fields = ['username', 'email', 'first_name', 'last_name', 'password', 'confirm_password']
    
    def validate(self, data):
        if data['password'] != data['confirm_password']:
            raise serializers.ValidationError("Passwords don't match.")
        return data
    
    def create(self, validated_data):
        validated_data.pop('confirm_password')
        user = User.objects.create_user(**validated_data)
        return user

class UserLoginSerializer(serializers.Serializer):
    username_or_email = serializers.CharField()
    password = serializers.CharField()
    
    def validate(self, data):
        username_or_email = data.get('username_or_email')
        password = data.get('password')
        
        if username_or_email and password:
            # Try to authenticate with username first
            user = authenticate(username=username_or_email, password=password)
            
            # If username authentication fails, try with email
            if not user:
                try:
                    # Check if the input is an email
                    if '@' in username_or_email:
                        user_obj = User.objects.get(email=username_or_email)
                        user = authenticate(username=user_obj.username, password=password)
                except User.DoesNotExist:
                    pass
            
            if not user:
                raise serializers.ValidationError('Invalid credentials.')
            if not user.is_active:
                raise serializers.ValidationError('User account is disabled.')
            data['user'] = user
        else:
            raise serializers.ValidationError('Must include username/email and password.')
        
        return data

class ForgotPasswordSerializer(serializers.Serializer):
    email = serializers.EmailField()
    
    def validate_email(self, value):
        users = User.objects.filter(email=value)
        if not users.exists():
            raise serializers.ValidationError('No user found with this email address.')
        elif users.count() > 1:
            # If multiple users with same email, use the most recent one
            user = users.order_by('-date_joined').first()
            # You might want to log this or handle it differently
            print(f"Warning: Multiple users found with email {value}, using most recent one")
        else:
            user = users.first()
        return value

class VerifyOTPSerializer(serializers.Serializer):
    email = serializers.EmailField()
    otp = serializers.CharField(max_length=6)
    
    def validate(self, data):
        email = data.get('email')
        otp = data.get('otp')
        
        users = User.objects.filter(email=email)
        if not users.exists():
            raise serializers.ValidationError('No user found with this email address.')
        elif users.count() > 1:
            # If multiple users with same email, use the most recent one
            user = users.order_by('-date_joined').first()
        else:
            user = users.first()
        
        # Get the most recent unused OTP for this user
        otp_obj = PasswordResetOTP.objects.filter(
            user=user,
            is_used=False
        ).order_by('-created_at').first()
        
        if not otp_obj:
            raise serializers.ValidationError('No valid OTP found. Please request a new OTP.')
        
        if otp_obj.is_expired():
            # Delete expired OTP
            otp_obj.delete()
            raise serializers.ValidationError('OTP has expired. Please request a new OTP.')
        
        # Check if OTP matches
        if otp_obj.otp != otp:
            raise serializers.ValidationError('Invalid OTP.')
        
        # Clear any other unused OTPs for this user (keep only the current one)
        PasswordResetOTP.objects.filter(
            user=user, 
            is_used=False
        ).exclude(id=otp_obj.id).delete()
        
        data['user'] = user
        data['otp_obj'] = otp_obj
        return data

class ResetPasswordSerializer(serializers.Serializer):
    email = serializers.EmailField()
    otp = serializers.CharField(max_length=6)
    new_password = serializers.CharField(min_length=8)
    confirm_password = serializers.CharField()
    
    def validate(self, data):
        email = data.get('email')
        otp = data.get('otp')
        new_password = data.get('new_password')
        confirm_password = data.get('confirm_password')
        
        if new_password != confirm_password:
            raise serializers.ValidationError("Passwords don't match.")
        
        users = User.objects.filter(email=email)
        if not users.exists():
            raise serializers.ValidationError('No user found with this email address.')
        elif users.count() > 1:
            # If multiple users with same email, use the most recent one
            user = users.order_by('-date_joined').first()
        else:
            user = users.first()
        
        # Get the most recent unused OTP for this user
        otp_obj = PasswordResetOTP.objects.filter(
            user=user,
            is_used=False
        ).order_by('-created_at').first()
        
        if not otp_obj:
            raise serializers.ValidationError('No valid OTP found. Please request a new OTP.')
        
        if otp_obj.is_expired():
            # Delete expired OTP
            otp_obj.delete()
            raise serializers.ValidationError('OTP has expired. Please request a new OTP.')
        
        # Check if OTP matches
        if otp_obj.otp != otp:
            raise serializers.ValidationError('Invalid OTP.')
        
        data['user'] = user
        data['otp_obj'] = otp_obj
        return data

class UserProfileSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', read_only=True)
    email = serializers.CharField(source='user.email', read_only=True)
    first_name = serializers.CharField(source='user.first_name', read_only=True)
    last_name = serializers.CharField(source='user.last_name', read_only=True)
    
    class Meta:
        model = UserProfile
        fields = ['username', 'email', 'first_name', 'last_name', 'phone_number', 
                 'date_of_birth', 'address', 'profile_picture', 'created_at', 'updated_at']

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'date_joined']
        read_only_fields = ['id', 'date_joined'] 