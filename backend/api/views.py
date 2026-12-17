from functools import wraps
from django.contrib.auth import authenticate, login 

from django.shortcuts import render, get_object_or_404, redirect
from django.contrib.auth.decorators import login_required
from django.core.exceptions import PermissionDenied
from django.http import HttpRequest, HttpResponse
from django.utils import timezone
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework import status
from .serializers import SignupSerializer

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


def user_has_role(user, *role_names: str) -> bool:
    if not user.is_authenticated:
        return False
    if user.is_superuser:
        return True
    if not isinstance(user, Users):
        return False
    return UserRoles.objects.filter(
        user_id=user,
        role_id__role_name__in=role_names,
    ).exists()


def _require_app_user(request: HttpRequest) -> Users:
    if not isinstance(request.user, Users):
        raise PermissionDenied(
            "This view requires an account using the configured application user model."
        )
    return request.user


def require_roles(*required_roles: str):
    def decorator(view_func):
        @login_required
        @wraps(view_func)
        def _wrapped_view(request: HttpRequest, *args, **kwargs):
            if not user_has_role(request.user, *required_roles):
                raise PermissionDenied
            return view_func(request, *args, **kwargs)

        return _wrapped_view

    return decorator


@login_required
def dashboard(request: HttpRequest) -> HttpResponse:
    user = _require_app_user(request)
    today = timezone.localdate()
    latest_memberships = (
        Memberships.objects.filter(
            user_id=user,
            start_date__lte=today,
            end_date__gte=today,
            status="active",
        )
        .select_related("category_id")
        .order_by("-start_date")[:5]
    )
    latest_news_posts = NewsPosts.objects.order_by("-publication_date")[:5]
    my_opportunities = Opportunities.objects.filter(
        user_id=user,
        opportunity_date__lte=today,
        deadline__gte=today,
        approval_status="published",
    )
    context = {
        "latest_memberships": latest_memberships,
        "pinned_news_posts": latest_news_posts,
        "my_opportunities": my_opportunities,
    }
    return render(request, "dashboard.html", context)

@login_required
def user_profile(request: HttpRequest) -> HttpResponse:
    user = _require_app_user(request)
    memberships = Memberships.objects.filter(user_id=user).select_related("category_id")
    user_roles = UserRoles.objects.filter(user_id=user).select_related("role_id")
    context = {
        "user": user,
        "memberships": memberships,
        "user_roles": user_roles,
    }
    return render(request, "user_profile.html", context)

@login_required
def user_roles(request: HttpRequest) -> HttpResponse:
    user = _require_app_user(request)
    user_roles = UserRoles.objects.filter(user_id=user).select_related("role_id")
    context = {
        "user": user,
        "user_roles": user_roles,
    }
    return render(request, "user_roles.html", context)

@login_required
def user_memberships(request: HttpRequest) -> HttpResponse:
    user = _require_app_user(request)
    memberships = Memberships.objects.filter(user_id=user).select_related("category_id")
    context = {
        "user": user,
        "memberships": memberships,
    }
    return render(request, "user_memberships.html", context)


@login_required
def user_communications(_request: HttpRequest) -> HttpResponse:
    return HttpResponse(
        "Communications cannot be scoped to a user until recipient relationships "
        "are represented in the data model.",
        status=501,
    )


@login_required
def user_resources(request: HttpRequest) -> HttpResponse:
    user = _require_app_user(request)
    resources = Resources.objects.filter(uploaded_by=user)
    context = {
        "user": user,
        "resources": resources,
    }
    return render(request, "user_resources.html", context)

@login_required
def user_news_posts(request: HttpRequest) -> HttpResponse:
    user = _require_app_user(request)
    news_posts = NewsPosts.objects.filter(author_id=user).order_by("-publication_date")
    context = {
        "user": user,
        "news_posts": news_posts,
    }
    return render(request, "user_news_posts.html", context)

@login_required
def user_events(request: HttpRequest) -> HttpResponse:
    events = Events.objects.filter(deadline__gte=timezone.localdate()).order_by("posted_date")
    context = {
        "user": request.user,
        "events": events,
    }
    return render(request, "user_events.html", context)

@login_required
def user_event_registrations(request: HttpRequest) -> HttpResponse:
    user = _require_app_user(request)
    event_registrations = EventRegistration.objects.filter(
        user_id=user
    ).select_related("event_id")
    context = {
        "user": user,
        "event_registrations": event_registrations,
    }
    return render(request, "user_event_registrations.html", context)


@login_required
def user_audit_logs(request: HttpRequest) -> HttpResponse:  
    user = _require_app_user(request)
    audit_logs = AuditLogs.objects.filter(user_id=user).order_by("-timestamp")
    context = {
        "user": user,
        "audit_logs": audit_logs,
    }
    return render(request, "user_audit_logs.html", context)

@login_required
def user_programme_applications(request: HttpRequest) -> HttpResponse:
    user = _require_app_user(request)
    programme_applications = ProgrammeApplications.objects.filter(
        user_id=user
    ).select_related("programme_id")
    context = {
        "user": user,
        "programme_applications": programme_applications,
    }
    return render(request, "user_programme_applications.html", context) 

@login_required
def user_discount_codes(request: HttpRequest) -> HttpResponse:
    today = timezone.localdate()
    discount_codes = DiscountCodes.objects.filter(
        is_active=True,
        valid_from__lte=today,
        valid_until__gte=today,
    )
    context = {
        "user": request.user,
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
    user = _require_app_user(request)
    today = timezone.localdate()

    opportunities = Opportunities.objects.filter(
        user_id=user,
        opportunity_date__lte=today,
        deadline__gte=today,
        approval_status="published",
    )

    return render(
        request,
        "user_opportunities.html",
        {"user": user, "opportunities": opportunities},
    )


@login_required
def user_payments(request: HttpRequest) -> HttpResponse:
    user = _require_app_user(request)
    payments = Payments.objects.filter(
        user_id=user,
    ).select_related("membership_id")

    return render(
        request,
        "user_payments.html",
        {"user": user, "payments": payments},
    )
    

@api_view(['POST'])
@permission_classes([AllowAny]) 
def login_view(request):
    username = request.data.get("username")
    password = request.data.get("password")

    user = authenticate(
        request,
        username = username,
        password = password,
    )  
    if user is None:
        return Response(
            {"detail": "Invalid username or password"},
            status = status.HTTP_401_UNAUTHORIZED,
        )
    login(request, user)
    return Response({
        "id": user.id,
        "username":user.username,
        "email":user.email,
        "first_name":user.first_name,
        "last_name":user.last_name,

    },
    status = status.HTTP_200_OK,
    )

def signup(request):
    serializer = SignupSerializer(data = request.data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status = status.HTTP_201_CREATED)
    return Response(serializer.errors, status = status.HTTP_400_BAD_REQUEST)  
                      