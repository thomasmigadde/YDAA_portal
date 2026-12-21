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
    OpportunityApplications,
    AuditLogs,
    ProgrammeApplications,
    DiscountCodes,
    Memberships,
    MembershipCategories,
    MembershipApplications,
    Chapters,
    Programmes,
    )


class CurrentUserSerializer(serializers.ModelSerializer):
    class Meta:
        model = Users
        fields = (
            'id',
            'username',
            'email',
            'first_name',
            'last_name',
            'phone_number',
            'address',
            'country',
            'institution',
            'bio',
            'interests',
            'member_id',
        )
        read_only_fields = ('id', 'username', 'email', 'member_id')


class PublicEventSerializer(serializers.ModelSerializer):
    class Meta:
        model = Events
        fields = ('event_id', 'title', 'description', 'posted_date', 'location', 'deadline')


class PublicOpportunitySerializer(serializers.ModelSerializer):
    class Meta:
        model = Opportunities
        fields = ('saved_opp_id', 'title', 'description', 'opportunity_date', 'deadline')


class MembershipCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = MembershipCategories
        fields = ('category_id', 'category_name', 'description', 'fee')


class ChapterSerializer(serializers.ModelSerializer):
    class Meta:
        model = Chapters
        fields = ('chapter_id', 'chapter_name', 'region')


class MembershipApplicationSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category_id.category_name', read_only=True)
    chapter_name = serializers.CharField(source='chapter_id.chapter_name', read_only=True)

    class Meta:
        model = MembershipApplications
        fields = (
            'application_id',
            'category_id',
            'category_name',
            'chapter_id',
            'chapter_name',
            'status',
            'reviewer_notes',
            'submitted_at',
        )
        read_only_fields = ('application_id', 'status', 'reviewer_notes', 'submitted_at')


class PublicNewsSerializer(serializers.ModelSerializer):
    class Meta:
        model = NewsPosts
        fields = ('news_id', 'title', 'content', 'publication_date')


class PublicProgrammeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Programmes
        fields = ('programme_id', 'title', 'description', 'start_date', 'end_date')


class AdminMembershipApplicationSerializer(serializers.ModelSerializer):
    applicant_name = serializers.SerializerMethodField()
    applicant_email = serializers.EmailField(source='user_id.email', read_only=True)
    category_name = serializers.CharField(source='category_id.category_name', read_only=True)
    chapter_name = serializers.CharField(source='chapter_id.chapter_name', read_only=True)

    class Meta:
        model = MembershipApplications
        fields = (
            'application_id',
            'applicant_name',
            'applicant_email',
            'category_name',
            'chapter_name',
            'status',
            'reviewer_notes',
            'submitted_at',
            'reviewed_at',
        )
        read_only_fields = (
            'application_id',
            'applicant_name',
            'applicant_email',
            'category_name',
            'chapter_name',
            'submitted_at',
            'reviewed_at',
        )

    def get_applicant_name(self, application):
        return application.user_id.get_full_name() or application.user_id.username


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = Users
        fields = ('id', 'username', 'email', 'first_name', 'last_name', 'phone_number', 'address')
        read_only_fields = ('id',)


class RoleSerializer(serializers.ModelSerializer):
    class Meta:
        model = Roles
        fields = ('role_id', 'role_name')
        read_only_fields = ('role_id',)


class UserRoleSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserRoles
        fields = ('user_role_id', 'user_id', 'role_id', 'assigned_at')
        read_only_fields = ('user_role_id', 'assigned_at')


class EventSerializer(serializers.ModelSerializer):
    class Meta:
        model = Events
        fields = ('event_id', 'title', 'description', 'posted_date', 'location', 'deadline')
        read_only_fields = ('event_id',)


class EventRegistrationSerializer(serializers.ModelSerializer):
    class Meta:
        model = EventRegistration
        fields = (
            'registration_id',
            'user_id',
            'event_id',
            'attendee_first_name',
            'attendee_last_name',
            'attendee_email',
            'attendee_phone_number',
            'organization',
            'notes',
            'accessibility_needs',
            'registration_date',
            'payment_status',
        )
        read_only_fields = ('registration_id', 'user_id', 'registration_date', 'payment_status')


class EventRegistrationDetailsSerializer(serializers.Serializer):
    attendee_first_name = serializers.CharField(max_length=30)
    attendee_last_name = serializers.CharField(max_length=30)
    attendee_email = serializers.EmailField()
    attendee_phone_number = serializers.CharField(max_length=30)
    organization = serializers.CharField(max_length=255, allow_blank=True, required=False)
    notes = serializers.CharField(allow_blank=True, required=False)
    accessibility_needs = serializers.CharField(allow_blank=True, required=False)


class NewsPostSerializer(serializers.ModelSerializer):
    class Meta:
        model = NewsPosts
        fields = ('news_id', 'title', 'content', 'publication_date', 'author_id')
        read_only_fields = ('news_id', 'publication_date', 'author_id')


class PaymentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Payments
        fields = (
            'payment_id',
            'membership_id',
            'user_id',
            'amount',
            'payment_method',
            'transaction_id',
            'status',
            'payment_date',
        )
        read_only_fields = ('payment_id', 'user_id', 'status', 'payment_date')


class ResourceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Resources
        fields = ('resource_id', 'title', 'upload_date', 'type', 'url', 'uploaded_by')
        read_only_fields = ('resource_id', 'upload_date', 'uploaded_by')


class OpportunitySerializer(serializers.ModelSerializer):
    class Meta:
        model = Opportunities
        fields = (
            'saved_opp_id',
            'user_id',
            'title',
            'description',
            'opportunity_date',
            'deadline',
            'approved_by',
            'approval_status',
        )
        read_only_fields = ('saved_opp_id', 'user_id', 'approved_by')


class OpportunityApplicationSerializer(serializers.ModelSerializer):
    opportunity_title = serializers.CharField(source='opportunity_id.title', read_only=True)

    class Meta:
        model = OpportunityApplications
        fields = (
            'application_id',
            'opportunity_id',
            'opportunity_title',
            'user_id',
            'application_date',
            'status',
            'notes',
        )
        read_only_fields = ('application_id', 'opportunity_title', 'user_id', 'application_date', 'status')
        validators = []


class AuditLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = AuditLogs
        fields = ('log_id', 'user_id', 'action', 'timestamp', 'ip_address', 'entity_table')
        read_only_fields = ('log_id', 'user_id', 'timestamp')


class ProgrammeApplicationSerializer(serializers.ModelSerializer):
    programme_title = serializers.CharField(source='programme_id.title', read_only=True)

    class Meta:
        model = ProgrammeApplications
        fields = (
            'application_id',
            'programme_id',
            'programme_title',
            'user_id',
            'application_date',
            'status',
            'notes',
        )
        read_only_fields = ('application_id', 'user_id', 'application_date', 'status')


class DiscountCodeSerializer(serializers.ModelSerializer):
    class Meta:
        model = DiscountCodes
        fields = ('code_id', 'code_string', 'discount_percent', 'valid_from', 'valid_until', 'is_active')
        read_only_fields = ('code_id',)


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
            'payment_status',
        )
        read_only_fields = ('membership_id', 'user_id')

class SignupSerializer(serializers.ModelSerializer):
    password_confirm = serializers.CharField(write_only=True)

    class Meta:
        model = Users
        fields = (
            'username',
            'email',
            'password',
            'password_confirm',
            'first_name',
            'last_name',
            'phone_number',
            'address',
        )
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
    