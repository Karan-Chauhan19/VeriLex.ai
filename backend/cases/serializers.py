from rest_framework import serializers
from .models import Case, Party, CaseDocument, CaseEvent, CaseNote
from django.contrib.auth.models import User


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'first_name', 'last_name', 'email']


class PartySerializer(serializers.ModelSerializer):
    class Meta:
        model = Party
        fields = '__all__'


class CaseDocumentSerializer(serializers.ModelSerializer):
    uploaded_by = UserSerializer(read_only=True)
    
    class Meta:
        model = CaseDocument
        fields = '__all__'


class CaseEventSerializer(serializers.ModelSerializer):
    created_by = UserSerializer(read_only=True)
    
    class Meta:
        model = CaseEvent
        fields = '__all__'


class CaseNoteSerializer(serializers.ModelSerializer):
    created_by = UserSerializer(read_only=True)
    
    class Meta:
        model = CaseNote
        fields = '__all__'


class CaseSerializer(serializers.ModelSerializer):
    assigned_attorney = UserSerializer(read_only=True)
    created_by = UserSerializer(read_only=True)
    parties = PartySerializer(many=True, read_only=True)
    documents = CaseDocumentSerializer(many=True, read_only=True)
    events = CaseEventSerializer(many=True, read_only=True)
    case_notes = CaseNoteSerializer(many=True, read_only=True)
    
    class Meta:
        model = Case
        fields = '__all__'


class CaseListSerializer(serializers.ModelSerializer):
    assigned_attorney = UserSerializer(read_only=True)
    parties_count = serializers.SerializerMethodField()
    documents_count = serializers.SerializerMethodField()
    events_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Case
        fields = [
            'id', 'case_number', 'title', 'case_type', 'status', 'priority',
            'court_name', 'filing_date', 'next_hearing_date', 'assigned_attorney',
            'progress_percentage', 'billing_amount', 'payment_status',
            'parties_count', 'documents_count', 'events_count', 'created_at'
        ]
    
    def get_parties_count(self, obj):
        return obj.parties.count()
    
    def get_documents_count(self, obj):
        return obj.documents.count()
    
    def get_events_count(self, obj):
        return obj.events.count()


class CaseCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Case
        fields = [
            'title', 'case_type', 'status', 'priority', 'court_name', 
            'court_location', 'case_number_court', 'filing_date', 
            'next_hearing_date', 'assigned_attorney', 'progress_percentage',
            'billing_amount', 'payment_status', 'description', 'notes'
        ]
    
    def create(self, validated_data):
        validated_data['created_by'] = self.context['request'].user
        return super().create(validated_data)
