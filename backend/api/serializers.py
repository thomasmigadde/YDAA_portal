from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from .models import (
    Users,
    Roles,
    UserRoles,
    Events,
    EventRegistration,
    NewsPosts,
    Payments,
    Resources,
    Opportunities,
    AuditLogs,
    ProgrammeApplications,
    DiscountCodes,
    Memberships,
    )
class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = Users
        fields = ('id', 'username', 'email', 'first_name', 'last_name','phone_number','address')
        read_only_fields = ('id', 'username', 'email', 'first_name', 'last_name','phone_number','address')

class RoleSerializer(serializers.ModelSerializer):
    class Meta:
        model = Roles
        fields = ('id', 'role_name')
        read_only_fields = ('id', 'role_name')

class UserRoleSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserRoles
        fields = ('id', 'user_id', 'role_id')
        read_only_fields = ('id', 'user_id', 'role_id')

class EventSerializer(serializers.ModelSerializer):
    class Meta:
        model = Events
        fields = ('id', 'event_name', 'event_date', 'event_location')
        read_only_fields = ('id', 'event_name', 'event_date', 'event_location')

class EventRegistrationSerializer(serializers.ModelSerializer):
    class Meta:
        model = EventRegistration
        fields = ('id', 'user_id', 'event_id')
        read_only_fields = ('id', 'user_id', 'event_id')

class NewsPostSerializer(serializers.ModelSerializer):
    class Meta:
        model = NewsPosts
        fields = ('id', 'title', 'content', 'author', 'published_date')
        read_only_fields = ('id', 'title', 'content', 'author', 'published_date')

class PaymentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Payments
        fields = ('id', 'user_id', 'amount', 'payment_date')
        read_only_fields = ('id', 'user_id', 'amount', 'payment_date')

class ResourceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Resources
        fields = ('id', 'title', 'description', 'file_url')
        read_only_fields = ('id', 'title', 'description', 'file_url')

class OpportunitySerializer(serializers.ModelSerializer):
    class Meta:
        model = Opportunities
        fields = ('id', 'title', 'description', 'deadline')
        read_only_fields = ('id', 'title', 'description', 'deadline')

class AuditLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = AuditLogs
        fields = ('id', 'user_id', 'action', 'timestamp')
        read_only_fields = ('id', 'user_id', 'action', 'timestamp')

class ProgrammeApplicationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Users
        fields = ('username', 'email', 'password', 'password_confirm','first_name', 'last_name','phone_number','address')

        def validate(self, data):
            if data['password'] != data['password_confirm']:
                raise serializers.ValidationError({"password": "Password fields didn't match."})
            validate_password(data['password'])
            return data

        def create(self, validated_data):
            user = Users.objects.create(
                username=validated_data['username'],
                email=validated_data['email'],
                first_name=validated_data['first_name'],
                last_name=validated_data['last_name'],
                phone_number=validated_data['phone_number'],
                address=validated_data['address']
            )
            user.set_password(validated_data['password'])
            user.save()
            return user

class DiscountCodeSerializer(serializers.ModelSerializer):
    class Meta:
        model = DiscountCodes
        fields = ('code_id',
                  'code_string',
                'code',
                'discount_percent',
                'valid_form',
                'valid_until',
                'is_active')
        read_only_fields = ('code_id', )

class MembershipSerializer(serializers.ModelSerializer):

    class Meta:
        model = Memberships
        fields = (
            'membership_id',
            'user_id',
            'category_id',
            'status',
            'start_date',
            'end_date',
            'payment_status')
        read_only_fields = ('membership_id',)

class SignupSerializer(serializers.ModelSerializer):
    password_confirm = serializers.CharField(write_only=True)

    class Meta:
        model = Users
        fields = ('username', 'email', 'password', 'password_confirm','first_name', 'last_name','phone_number','address')
        extra_kwargs = {
            'password': {'write_only': True},
        }

    def validate(self, data):
        if data['password'] != data['password_confirm']:
            raise serializers.ValidationError({"password": "Password fields didn't match."})
        validate_password(data['password'])
        return data

    def create(self, validated_data):
        user = Users.objects.create(
            username=validated_data['username'],
            email=validated_data['email'],
            first_name=validated_data['first_name'],
            last_name=validated_data['last_name'],
            phone_number=validated_data['phone_number'],
            address=validated_data['address']
        )
        user.set_password(validated_data['password'])
        user.save()
        return user
    