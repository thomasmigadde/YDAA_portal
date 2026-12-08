from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from django.utils import timezone
from .models import (
    Users,
    Roles,
    UserRoles,
    Chapters,
    Events,
    EventRegistrationList,
    EventRegistration,
    NewsPosts,
    Communications,
    Payments,
    Resources,
    Opportunities,
    AuditLogs,
    ApplicationReviews,
    ProgrammeApplications,
    Programmes,
    DiscountCodes,
    Memberships,
    MembershipCategories,

)

class UserRoleInline(admin.TabularInline):
    model = UserRoles
    extra = 1
    fk_name = 'user'
    autocomplete_fields = ['role', 'chapter', 'membership_category']

class MembershipInline(admin.TabularInline):
    model = Memberships
    extra = 1
    can_delete = False
    fk_name = 'user'
    autocomplete_fields = ['membership_category', 'chapter']  

class ApplicationReviewInline(admin.TabularInline):
    model = ApplicationReviews
    extra = 1
    fk_name = 'application'
    autocomplete_fields = ['reviewer']      
# Register your models




class ProgrammeApplicationsAdmin(admin.ModelAdmin):
    list_display = ('application_id', 'programme_id', 'user_id', 'application_date', 'status', 'notes')
    list_filter = ('status','programme')
    search_fields = ('programme_id__name', 'user_id__username', 'status')
    inlines = [ApplicationReviewInline]

@admin.site.register(ProgrammeApplications,ProgrammeApplicationsAdmin)

@admin.action(description = "Approve and publish selected opportunites")
def publish_opportunities(modeladmin, request, queryset):
    queryset.update(
        approval_status = Opportunities.ApprovalStatus.PUBLISHED,
        approved_by = request.user,
    )

@admin.register(Opportunities)
class OpportunitiesAdmin(admin.ModelAdmin):
    list_display = (
        'title',
        'posted_by',
        'deadline',
    )
    list_filter = ('opportunity_type','status')
    search_fields = ('title', 'summary')
    autocomplete_fields = ('posted_by', 'approved_by')
    actions = [publish_opportunities]

@admin.register(Events)
class EventsAdmin(admin.ModelAdmin):
    list_display = (
        'name',
        'title',
        'chapter',
        'start_at',
    )
    list_filter = ('format', 'is_published', 'chapter', 'currency')
    search_fields = ('title', 'location')
    prepopulated_fields = {'slug': ('title')}
    autocomplete_fields = ('chapter', 'created_by')

@admin.register(EventRegistration)

class EventRegistrationAdmin(admin.ModelAdmin):
    list_display = (
        'event',
        'user',
        'registration_date',
    )
    list_filter = ('event',)
    search_fields = ('event__title', 'user__username')
    autocomplete_fields = ('event', 'user')

@admin.register(NewsPosts)
class NewsPostsAdmin(admin.ModelAdmin):
    list_display = (
        'title',
        'chapter',
        'created_at',
    )
    list_filter = ('chapter',)
    search_fields = ('title', 'content')
    prepopulated_fields = {'slug': ('title')}
    autocomplete_fields = ('chapter', 'created_by') 


@admin.register(Communications)
class CommunicationsAdmin(admin.ModelAdmin):
    list_display = (
        'subject',
        'chapter',
        'sent_at',
    )
    list_filter = ('chapter',)
    search_fields = ('subject', 'content')
    autocomplete_fields = ('chapter', 'sent_by')

@admin.register(Payments)
class PaymentsAdmin(admin.ModelAdmin):
    list_display = (
        'payment_id',
        'user',
        'amount',
        'currency',
        'status',
        'created_at',
    )
    list_filter = ('status', 'currency')
    search_fields = ('user__username',)
    autocomplete_fields = ('user','membership_category', 'chapter')

@admin.register(Resources)
class ResourcesAdmin(admin.ModelAdmin):
    list_display = (
        'title',
        'chapter',
        'created_at',
    )
    list_filter = ('chapter',)
    search_fields = ('title', 'description')
    autocomplete_fields = ('chapter', 'created_by')


@admin.register(DiscountCodes)
class DiscountCodesAdmin(admin.ModelAdmin):
    list_display = (
        'code',
        'discount_percentage',
        'valid_from',
        'valid_to',
        'is_active',
    )
    list_filter = ('is_active','valid_from','valid_to')
    search_fields = ('code','discount_percentage')

@admin.register(MembershipCategories)
class MembershipCategoriesAdmin(admin.ModelAdmin):
    list_display = (
        'name',
        'description',
        'price',
        'duration',
    )
    search_fields = ('name', 'description')
    autocomplete_fields = ('created_by', 'updated_by')
    list_filter = ('duration','price')

@admin.register(Memberships)
class MembershipsAdmin(admin.ModelAdmin):
    list_display = (
        'user',
        'membership_category',
        'chapter',
        'start_date',
        'end_date',
    )
    list_filter = ('membership_category', 'chapter')
    search_fields = ('user__username', 'membership_category__name', 'chapter__name')
    autocomplete_fields = ('user', 'membership_category', 'chapter')

@admin.register(AuditLogs)
class AuditLogsAdmin(admin.ModelAdmin):
    list_display = (
        'action',
        'user',
        'timestamp',
    )
    list_filter = ('action', 'timestamp')
    autocomplete_fields = ('user','membership_category', 'chapter')

@admin.register(Programmes)
class ProgrammesAdmin(admin.ModelAdmin):    
    list_display = (
        'name',
        'description',
        'start_date',
        'end_date',
    )
    list_filter = ('start_date', 'end_date')
    search_fields = ('name', 'description')

@admin.register(Roles)
class RolesAdmin(admin.ModelAdmin):
    list_display = (
        'name',
        'description',
    )
    search_fields = ('name', 'description')
    autocomplete_fields = ('created_by', 'updated_by')

@admin.register(Chapters)
class ChaptersAdmin(admin.ModelAdmin):
    list_display = (
        'name',
        'description',
        'country',
    )
    search_fields = ('name', 'description', 'country')
    autocomplete_fields = ('created_by', 'updated_by')

@admin.register(Users)
class UsersAdmin(UserAdmin):
    list_display = (
        'username',
        'email',
        'first_name',
        'last_name',
        'is_active',
        'is_staff',
    )
    list_filter = ('is_active', 'is_staff', 'roles__role')
    search_fields = ('username', 'email', 'first_name', 'last_name')
    autocomplete_fields = ('roles',)
    inlines = [UserRoleInline, MembershipInline]

@admin.register(UserRoles)
class UserRolesAdmin(admin.ModelAdmin):
    list_display = (
        'user',
        'role',
        'chapter',
        'membership_category',
    )
    list_filter = ('role', 'chapter', 'membership_category')
    search_fields = ('user__username', 'role__name', 'chapter__name', 'membership_category__name')
    autocomplete_fields = ('user', 'role', 'chapter', 'membership_category')

@admin.register(EventRegistrationList)
class EventRegistrationListAdmin(admin.ModelAdmin):
    list_display = (
        'event',
        'user',
        'registration_date',
    )
    list_filter = ('event',)
    search_fields = ('event__title', 'user__username')
    autocomplete_fields = ('event', 'user')                                                       
