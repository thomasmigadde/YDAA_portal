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
            'account_type',
            'cv',
            'can_offer',
            'looking_for',
            'recommendation_opt_in',
            'photo',
        )
        read_only_fields = ('id', 'username', 'email', 'member_id','account_type')

    def validate_cv(self, value):
        if value and value.size > 5 *1024*1024:
            raise serializers.ValidationError("The CV must be 5 MB or less")
        return value    


class PublicEventSerializer(serializers.ModelSerializer):
    class Meta:
        model = Events
        fields = ('event_id', 'title', 'description', 'posted_date', 'location', 'deadline', 'poster')


class PublicOpportunitySerializer(serializers.ModelSerializer):
    class Meta:
        model = Opportunities
        fields = ('saved_opp_id', 'title', 'description', 'opportunity_date', 'deadline','poster','category')


class MembershipCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = MembershipCategories
        fields = ('category_id',
                   'category_name', 
                   'description', 
                   'fee',
                   'requires_student_proof',
                   )





class MembershipApplicationSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category_id.category_name', read_only=True)

    class Meta:
        model = MembershipApplications
        fields = (
            'student_proof',
            'application_id',
            'category_id',
            'category_name',
            'status',
            'reviewer_notes',
            'submitted_at',
        )
        read_only_fields = ('application_id', 'status', 'reviewer_notes', 'submitted_at')

    def validate(self, attrs):
        category = attrs.get('category_id')
        proof = attrs.get('student_proof')


        existing_proof = (
            self.instance.student_proof
            if self.instance and self.instance.student_proof
            else None
        )
        if category.requires_student_proof and not proof and not existing_proof:
            raise serializers.ValidationError({
                'student_proof': 'Upload proof of student status.'
            })

        if proof and proof.size > 5 * 1024 * 1024:
            raise serializers.ValidationError({
                'student_proof': 'The proof file must be 5 MB or smaller.'
            })

        return attrs


class AdminMembershipSerializer(serializers.ModelSerializer):
    member_name = serializers.SerializerMethodField()
    member_email = serializers.EmailField(source = 'user_id.email', read_only = True)
    category_name = serializers.CharField(
        source = 'category_id.category_name',
        read_only = True
    )


    class Meta:
        model = Memberships
        fields = (
            'membership_id',
            'user_id',
            'member_name',
            'member_email',
            'category_id',
            'category_name',
            'start_date',
            'end_date',
            'status',
            'payment_status',
        )

    def get_member_name(self, membership):
        return(
            membership.user_id.get_full_name()
            or membership.user_id.username
        )    
class PublicNewsSerializer(serializers.ModelSerializer):
    class Meta:
        model = NewsPosts
        fields = ('news_id', 'title', 'content', 'publication_date')


class PublicProgrammeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Programmes
        fields = ('programme_id', 'title', 'description', 'start_date', 'end_date','poster')


class AdminMembershipApplicationSerializer(serializers.ModelSerializer):
    applicant_name = serializers.SerializerMethodField()
    applicant_email = serializers.EmailField(source='user_id.email', read_only=True)
    applicant_address = serializers.CharField(source='user_id.address', read_only=True)
    category_name = serializers.CharField(source='category_id.category_name', read_only=True)
    category_requires_student_proof = serializers.BooleanField(
        source='category_id.requires_student_proof',
        read_only=True,
    )
    student_proof_submitted = serializers.SerializerMethodField()

    class Meta:
        model = MembershipApplications
        fields = (
            'application_id',
            'applicant_name',
            'applicant_email',
            'applicant_address',
            'category_name',
            'category_requires_student_proof',
            'student_proof_submitted',
            'status',
            'reviewer_notes',
            'submitted_at',
            'reviewed_at',
        )
        read_only_fields = (
            'application_id',
            'applicant_name',
            'applicant_email',
            'applicant_address',
            'category_name',
            'category_requires_student_proof',
            'student_proof_submitted',
            'submitted_at',
            'reviewed_at',
        )

    def get_applicant_name(self, application):
        return application.user_id.get_full_name() or application.user_id.username

    def get_student_proof_submitted(self, application):
        return bool(application.student_proof)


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
        fields = ('event_id', 'title', 'description', 'posted_date', 'location', 'deadline', 'poster', 'status')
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
        fields = ('news_id', 'title', 'content', 'publication_date', 'author_id', 'status')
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
            'poster',
            'category',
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
            'cv',
        )
        read_only_fields = ('application_id', 'opportunity_title', 'user_id', 'application_date', 'status')
        extra_kwargs = {
            'cv': {'required': False, 'allow_null': True, 'write_only': True},
        }
        validators = []

    def validate_cv(self, value):
        if value and value.size > 5 * 1024 * 1024:
            raise serializers.ValidationError('CV files must be 5 MB or smaller.')
        return value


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
            'account_type',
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
            address=validated_data['address'],
            account_type = validated_data['account_type']
        )
        user.set_password(validated_data['password'])
        user.save()
        return user

class PublicNewsSerializer(serializers.ModelSerializer):
    author_name = serializers.SerializerMethodField()

    class Meta:
        model = NewsPosts
        fields = (
            'news_id',
            'title',
            'content',
            'publication_date',
            'author_name',

        ) 

    def get_author_name(self, news_post):
        author = news_post.author_id
        return author.get_full_name() or author.username      
    

class RequirePosterMixin:
    def validate(self,attributes):
        if "poster" in attributes:
            poster = attributes["poster"]
        else:
            poster = getattr(self.instance, "poster", None)


        if not poster:
            raise serializers.ValidationError({
                "poster":"Upload a poster image before saving"
            })  

        if "poster" in attributes and poster.size > 5 * 1024 * 1024:
            raise serializers.ValidationError({
                "poster":"The poster muster be 5 MBs or less"
            })  
        return attributes        