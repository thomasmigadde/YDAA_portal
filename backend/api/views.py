from django.shortcuts import render
from django.contrib.auth import login
from django.contrib.auth.decorators import login_required
from django.core.exceptions import PermissionDenied
from django.db.models import Q
from django.http import JsonResponse, HttpResponse, HttpResponseBadRequest, HttpRequest, HttpResponseForbidden
from django.shortcuts import get_object_or_404 ,redirect,render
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


# Create your views here.
def require_roles(*required_roles):
    def decorator(view_func):
        def _wrapped_view(request, *args, **kwargs):
            if not request.user.is_authenticated:
                return redirect("login")  # Redirect to login page if user is not authenticated
            user_roles = UserRoles.objects.filter(user=request.user).values_list('role__code', flat=True)
            if not any(role in user_roles for role in required_roles):
                return HttpResponseForbidden('You are not allowed to access this page')  # Raise permission denied if user doesn't have required roles
            return view_func(request, *args, **kwargs)
        return _wrapped_view
    return decorator


def user_has_role(User, *UserRoles: str) -> bool:
    if not User.is_authenticated:
        return False
    if User.is_superuser:
        return True
    return Users.Roles.filter(code__in = UserRoles).exists()

def user_has_permission(User, permission: str) -> bool:
    if not User.is_authenticated:
        return False
    if User.is_superuser:
        return True
    return Users.Roles.filter(permissions__code = permission).exists()    


def user_has_chapter(User, chapter_id: int) -> bool:
    if not User.is_authenticated:
        return False
    if User.is_superuser:
        return True
    return Users.Chapters.filter(id = chapter_id).exists()

def user_has_membership_category(User, membership_category_id: int) -> bool:
    if not User.is_authenticated:
        return False
    if User.is_superuser:
        return True
    return Users.MembershipCategories.filter(id = membership_category_id).exists()

@login_required
def dashboard(request: HttpRequest) -> HttpResponse:
    now = timezone.now()

    latest_memberships = (
        
        Memberships.objects.filter(
            Q(start_date__lte=now) & Q(end_date__gte=now)
        )
        .select_related("user", "membership_category")
        .order_by("-start_date")[:5]
    )
    pinned_news_posts = NewsPosts.objects.filter(is_pinned=True).order_by("-created_at")[:5]
    my_opportunities = Opportunities.objects.filter(
        Q(start_date__lte=now) & Q(end_date__gte=now) & Q(user=request.user))
    context = {
        "latest_memberships": latest_memberships,
        "pinned_news_posts": pinned_news_posts,
        "my_opportunities": my_opportunities,
    }
    return render(request, "dashboard.html", context)

@login_required
def user_profile(request: HttpRequest) -> HttpResponse:
    user = request.user
    memberships = Memberships.objects.filter(user=user).select_related("membership_category", "chapter")
    user_roles = UserRoles.objects.filter(user=user).select_related("role", "chapter", "membership_category")
    context = {
        "user": user,
        "memberships": memberships,
        "user_roles": user_roles,
    }
    return render(request, "user_profile.html", context)

@login_required
def user_roles(request: HttpRequest) -> HttpResponse:
    user = request.user
    user_roles = UserRoles.objects.filter(user=user).select_related("role", "chapter", "membership_category")
    context = {
        "user": user,
        "user_roles": user_roles,
    }
    return render(request, "user_roles.html", context)

@login_required
def user_memberships(request: HttpRequest) -> HttpResponse:
    user = request.user
    memberships = Memberships.objects.filter(user=user).select_related("membership_category", "chapter")
    context = {
        "user": user,
        "memberships": memberships,
    }
    return render(request, "user_memberships.html", context)


@login_required
def user_communications(request: HttpRequest) -> HttpResponse:
    user = request.user
    communications = Communications.objects.filter(user=user).select_related("event", "news_post")
    context = {
        "user": user,
        "communications": communications,
    }
    return render(request, "user_communications.html", context)


@login_required
def user_resources(request: HttpRequest) -> HttpResponse:
    user = request.user
    resources = Resources.objects.filter(user=user).select_related("opportunity", "news_post")
    context = {
        "user": user,
        "resources": resources,
    }
    return render(request, "user_resources.html", context)

@login_required
def user_news_posts(request: HttpRequest) -> HttpResponse:
    user = request.user
    news_posts = NewsPosts.objects.filter(user=user).select_related("chapter")
    context = {
        "user": user,
        "news_posts": news_posts,
    }
    return render(request, "user_news_posts.html", context)

@login_required
def user_events(request: HttpRequest) -> HttpResponse:
    user = request.user
    events = Events.objects.filter(user=user).select_related("chapter")
    context = {
        "user": user,
        "events": events,
    }
    return render(request, "user_events.html", context) 

@login_required
def user_event_registrations(request: HttpRequest) -> HttpResponse:
    user = request.user
    event_registrations = EventRegistration.objects.filter(user=user).select_related("event")
    context = {
        "user": user,
        "event_registrations": event_registrations,
    }
    return render(request, "user_event_registrations.html", context)


@login_required
def user_audit_logs(request: HttpRequest) -> HttpResponse:  
    user = request.user
    audit_logs = AuditLogs.objects.filter(user=user).select_related("action", "content_type")
    context = {
        "user": user,
        "audit_logs": audit_logs,
    }
    return render(request, "user_audit_logs.html", context)

@login_required
def user_programme_applications(request: HttpRequest) -> HttpResponse:
    user = request.user
    programme_applications = ProgrammeApplications.objects.filter(user=user).select_related("programme", "application_review")
    context = {
        "user": user,
        "programme_applications": programme_applications,
    }
    return render(request, "user_programme_applications.html", context) 

@login_required
def user_discount_codes(request: HttpRequest) -> HttpResponse:
    user = request.user
    discount_codes = DiscountCodes.objects.filter(user=user).select_related("membership_category", "chapter")
    context = {
        "user": user,
        "discount_codes": discount_codes,
    }
    return render(request, "user_discount_codes.html", context)

@require_roles('admin', 'manager')
def manage_users(request: HttpRequest) -> HttpResponse:
    users = Users.objects.all()
    context = {
        "users": users,
    }
    return render(request, "manage_users.html", context)

@require_roles('admin', 'manager')
def manage_roles(request: HttpRequest) -> HttpResponse: 
    roles = Roles.objects.all()
    context = {
        "roles": roles,
    }
    return render(request, "manage_roles.html", context)    

@login_required
def user_opportunities(request: HttpRequest) -> HttpResponse:
    today = timezone.localdate()

    opportunities = Opportunities.objects.filter(
        user_id=request.user,
        opportunity_date__lte=today,
        deadline__gte=today,
    )

    return render(
        request,
        "user_opportunities.html",
        {"user": request.user, "opportunities": opportunities},
    )


@login_required
def user_payments(request: HttpRequest) -> HttpResponse:
    payments = Payments.objects.filter(
        user_id=request.user,
    ).select_related("membership_id")

    return render(
        request,
        "user_payments.html",
        {"user": request.user, "payments": payments},
    )
    
                       