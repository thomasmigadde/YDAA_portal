from django.contrib import admin
from django.contrib.auth.admin import UserAdmin

from .models import (
    ApplicationReviews,
    AuditLogs,
    Chapters,
    Communications,
    DiscountCodes,
    EventRegistration,
    EventRegistrationList,
    Events,
    MembershipCategories,
    MembershipApplications,
    Memberships,
    NewsPosts,
    Opportunities,
    OpportunityApplications,
    Payments,
    ProgrammeApplications,
    Programmes,
    Resources,
    Roles,
    UserRoles,
    Users,
)


class UserRoleInline(admin.TabularInline):
    model = UserRoles
    fk_name = "user_id"
    extra = 1
    autocomplete_fields = ("role_id",)


class MembershipInline(admin.TabularInline):
    model = Memberships
    fk_name = "user_id"
    extra = 1
    can_delete = False
    autocomplete_fields = ("category_id",)


class ApplicationReviewInline(admin.TabularInline):
    model = ApplicationReviews
    fk_name = "application_id"
    extra = 1
    autocomplete_fields = ("reviewer_id",)


class ProgrammeApplicationsAdmin(admin.ModelAdmin):
    list_display = (
        "application_id",
        "programme_id",
        "user_id",
        "application_date",
        "status",
    )
    list_filter = ("status", "programme_id")
    search_fields = ("programme_id__title", "user_id__username", "status")
    inlines = (ApplicationReviewInline,)


admin.site.register(ProgrammeApplications, ProgrammeApplicationsAdmin)


@admin.register(OpportunityApplications)
class OpportunityApplicationsAdmin(admin.ModelAdmin):
    list_display = ("application_id", "opportunity_id", "user_id", "application_date", "status")
    list_filter = ("status", "application_date")
    search_fields = ("opportunity_id__title", "user_id__username", "user_id__email")


@admin.register(MembershipApplications)
class MembershipApplicationsAdmin(admin.ModelAdmin):
    list_display = (
        "application_id",
        "user_id",
        "category_id",
        "chapter_id",
        "status",
        "submitted_at",
        "reviewed_at",
    )
    list_filter = ("status", "category_id", "chapter_id", "submitted_at")
    search_fields = (
        "user_id__username",
        "user_id__email",
        "user_id__first_name",
        "user_id__last_name",
    )
    readonly_fields = ("submitted_at",)
    autocomplete_fields = ("user_id", "category_id", "chapter_id")


@admin.action(description="Approve and publish selected opportunities")
def publish_opportunities(modeladmin, request, queryset):
    queryset.update(
        approval_status="published",
        approved_by=request.user.get_username(),
    )


@admin.register(Opportunities)
class OpportunitiesAdmin(admin.ModelAdmin):
    list_display = ("title", "user_id", "deadline", "approval_status")
    list_filter = ("approval_status", "deadline")
    search_fields = ("title", "user_id__username")
    autocomplete_fields = ("user_id",)
    actions = (publish_opportunities,)


@admin.register(Events)
class EventsAdmin(admin.ModelAdmin):
    list_display = ("title", "posted_date", "deadline")
    list_filter = ("posted_date", "deadline")
    search_fields = ("title", "location")


@admin.register(EventRegistration)
class EventRegistrationAdmin(admin.ModelAdmin):
    list_display = (
        "event_id",
        "attendee_first_name",
        "attendee_last_name",
        "attendee_email",
        "registration_date",
        "payment_status",
    )
    list_filter = ("payment_status", "registration_date")
    search_fields = ("event_id__title", "attendee_first_name", "attendee_last_name", "attendee_email")
    autocomplete_fields = ("event_id", "user_id")


@admin.register(EventRegistrationList)
class EventRegistrationListAdmin(admin.ModelAdmin):
    list_display = ("user_id", "date", "max_capacity", "registration_fee")
    list_filter = ("date",)
    search_fields = ("user_id__username", "location")
    autocomplete_fields = ("user_id",)


@admin.register(NewsPosts)
class NewsPostsAdmin(admin.ModelAdmin):
    list_display = ("title", "publication_date", "author_id")
    list_filter = ("publication_date",)
    search_fields = ("title", "content", "author_id__username")
    autocomplete_fields = ("author_id",)


@admin.register(Communications)
class CommunicationsAdmin(admin.ModelAdmin):
    list_display = ("subject", "sent_date", "status")
    list_filter = ("status", "sent_date")
    search_fields = ("subject", "recipient_list", "body")


@admin.register(Payments)
class PaymentsAdmin(admin.ModelAdmin):
    list_display = (
        "payment_id",
        "user_id",
        "membership_id",
        "amount",
        "payment_method",
        "status",
        "payment_date",
    )
    list_filter = ("status", "payment_date")
    search_fields = ("user_id__username", "transaction_id")
    autocomplete_fields = ("user_id", "membership_id")


@admin.register(Resources)
class ResourcesAdmin(admin.ModelAdmin):
    list_display = ("title", "type", "upload_date", "uploaded_by")
    list_filter = ("type", "upload_date")
    search_fields = ("title", "uploaded_by__username")
    autocomplete_fields = ("uploaded_by",)


@admin.register(DiscountCodes)
class DiscountCodesAdmin(admin.ModelAdmin):
    list_display = ("code_string", "discount_percent", "valid_from", "valid_until", "is_active")
    list_filter = ("is_active", "valid_from", "valid_until")
    search_fields = ("code_string",)


@admin.register(MembershipCategories)
class MembershipCategoriesAdmin(admin.ModelAdmin):
    list_display = ("category_name", "fee")
    search_fields = ("category_name", "description")


@admin.register(Memberships)
class MembershipsAdmin(admin.ModelAdmin):
    list_display = (
        "user_id",
        "category_id",
        "start_date",
        "end_date",
        "status",
        "payment_status",
    )
    list_filter = ("status", "payment_status", "start_date", "end_date")
    search_fields = ("user_id__username", "category_id__category_name")
    autocomplete_fields = ("user_id", "category_id")


@admin.register(AuditLogs)
class AuditLogsAdmin(admin.ModelAdmin):
    list_display = ("user_id", "action", "timestamp", "entity_table")
    list_filter = ("action", "timestamp")
    search_fields = ("user_id__username", "action", "entity_table", "ip_address")
    autocomplete_fields = ("user_id",)


@admin.register(Programmes)
class ProgrammesAdmin(admin.ModelAdmin):
    list_display = ("title", "start_date", "end_date")
    list_filter = ("start_date", "end_date")
    search_fields = ("title", "description")


@admin.register(Roles)
class RolesAdmin(admin.ModelAdmin):
    list_display = ("role_name",)
    search_fields = ("role_name",)


@admin.register(Chapters)
class ChaptersAdmin(admin.ModelAdmin):
    list_display = ("chapter_name", "region")
    search_fields = ("chapter_name", "region")


@admin.register(Users)
class UsersAdmin(UserAdmin):
    list_display = (
        "username",
        "email",
        "first_name",
        "last_name",
        "is_active",
        "is_staff",
    )
    list_filter = ("is_active", "is_staff", "is_superuser", "groups")
    search_fields = ("username", "email", "first_name", "last_name")
    inlines = (UserRoleInline, MembershipInline)


@admin.register(UserRoles)
class UserRolesAdmin(admin.ModelAdmin):
    list_display = ("user_id", "role_id", "assigned_at")
    list_filter = ("role_id", "assigned_at")
    search_fields = ("user_id__username", "role_id__role_name")
    autocomplete_fields = ("user_id", "role_id")
