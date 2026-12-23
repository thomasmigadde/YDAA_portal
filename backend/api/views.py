from functools import wraps
from datetime import timedelta
from django.contrib.auth import authenticate, login, logout

from django.shortcuts import render, get_object_or_404, redirect
from django.contrib.auth.decorators import login_required
from django.core.exceptions import PermissionDenied
from django.http import HttpRequest, HttpResponse
from django.utils import timezone
from django.db.models import Sum
from django.views.decorators.csrf import ensure_csrf_cookie
from django.middleware.csrf import get_token
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from .serializers import (
    NewsPostSerializer,
    CurrentUserSerializer,
    ChapterSerializer,
    AdminMembershipApplicationSerializer,
    MembershipApplicationSerializer,
    MembershipCategorySerializer,
    AdminMembershipSerializer,
    PublicEventSerializer,
    PublicNewsSerializer,
    PublicOpportunitySerializer,
    PublicProgrammeSerializer,
    ProgrammeApplicationSerializer,
    SignupSerializer,
    EventSerializer,
    EventRegistrationDetailsSerializer,
    EventRegistrationSerializer,
    OpportunitySerializer,
    OpportunityApplicationSerializer,
)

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
    DirectMessage,
    InAppNotification,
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

from django.db.models import Q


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

    if not isinstance(username, str) or not username.strip() or not isinstance(password, str) or not password:
        return Response(
            {"detail": "Username and password are required."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    user = authenticate(
        request,
        username=username.strip(),
        password=password,
    )
    if user is None:
        return Response(
            {"detail": "Invalid username or password"},
            status=status.HTTP_401_UNAUTHORIZED,
        )
    login(request, user)
    roles = list(
        UserRoles.objects.filter(user_id=user)
        .select_related('role_id')
        .values_list('role_id__role_name', flat=True)
    )
    is_admin = user.is_superuser or 'admin' in roles or 'manager' in roles
    return Response({
        "id": user.id,
        "username": user.username,
        "email": user.email,
        "first_name": user.first_name,
        "last_name": user.last_name,
        "is_superuser": user.is_superuser,
        "is_admin": is_admin,
        "roles": roles,
    },
    status=status.HTTP_200_OK,
    )


@api_view(['POST'])
@permission_classes([AllowAny])
def signup(request):
    serializer = SignupSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    user = serializer.save()
    signed_in_user = authenticate(
        request,
        username=user.username,
        password=request.data.get("password"),
    )

    if signed_in_user is None:
        return Response(
            {"detail": "Automatic login failed"},
            status=status.HTTP_401_UNAUTHORIZED,
        )

    login(request, signed_in_user)
    return Response({
        "id": signed_in_user.id,
        "username": signed_in_user.username,
        "email": signed_in_user.email,
        "first_name": signed_in_user.first_name,
        "last_name": signed_in_user.last_name,
    }, status=status.HTTP_201_CREATED)


@api_view(['GET'])
@permission_classes([AllowAny])
@ensure_csrf_cookie
def csrf_token(request):
    return Response({"csrfToken": get_token(request)})


@api_view(['GET', 'PATCH'])
@permission_classes([IsAuthenticated])
def current_user(request):
    user = _require_app_user(request)
    if request.method == 'PATCH':
        serializer = CurrentUserSerializer(user, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
    else:
        serializer = CurrentUserSerializer(user)

    today = timezone.localdate()
    membership = (
        Memberships.objects.filter(
            user_id=user,
            status='active',
            start_date__lte=today,
            end_date__gte=today,
        )
        .select_related('category_id')
        .order_by('-start_date')
        .first()
    )
    missing_fields = missing_account_fields(user)
    return Response({
        "user": serializer.data,
        "roles": list(
            UserRoles.objects.filter(user_id=user)
            .select_related('role_id')
            .values_list('role_id__role_name', flat=True)
        ),
        "is_superuser": user.is_superuser,
        "is_admin": user.is_superuser or user_has_role(user, 'admin', 'manager'),
        "membership": {
            "category": membership.category_id.category_name,
            "start_date": membership.start_date,
            "end_date": membership.end_date,
            "payment_status": membership.payment_status,
        } if membership else None,
        "profile_complete":not missing_fields,
        "missing_profile_fields":missing_fields,
    })


@api_view(['POST'])
@permission_classes([AllowAny])
def logout_view(request):
    logout(request)
    return Response(status=status.HTTP_204_NO_CONTENT)


@api_view(['GET'])
@permission_classes([AllowAny])
def public_events(request):
    events = Events.objects.filter(deadline__gte=timezone.localdate()).order_by('posted_date')
    return Response(PublicEventSerializer(events, many=True).data)


@api_view(['GET'])
@permission_classes([AllowAny])
def public_opportunities(request):
    today = timezone.localdate()
    opportunities = Opportunities.objects.filter(
        opportunity_date__lte=today,
        deadline__gte=today,
        approval_status='published',
    ).order_by('deadline')
    return Response(PublicOpportunitySerializer(opportunities, many=True).data)


@api_view(['GET'])
@permission_classes([AllowAny])
def public_news(request):
    news_posts = NewsPosts.objects.order_by('-publication_date')[:10]
    return Response(PublicNewsSerializer(news_posts, many=True).data)


@api_view(['GET'])
@permission_classes([AllowAny])
def membership_categories(request):
    categories = MembershipCategories.objects.all()
    return Response(MembershipCategorySerializer(categories, many=True).data)


@api_view(['GET'])
@permission_classes([AllowAny])
def public_chapters(request):
    chapters = Chapters.objects.all()
    return Response(ChapterSerializer(chapters, many=True).data)


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def user_membership_applications(request):
    user = _require_app_user(request)
    
    if request.method == 'POST':
        missing_fields = missing_account_fields(user)
        if missing_fields:
            return Response(
            {
                "detail":"Complete your account profile",
                "missing_fields":missing_fields,
            },
            status=status.HTTP_400_BAD_REQUEST
        )
        

        serializer = MembershipApplicationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        has_open_application = MembershipApplications.objects.filter(
            user_id=user,
            status__in=('submitted', 'approved', 'more_information'),
        ).exists()
        if has_open_application:
            return Response(
                {"detail": "You already have an active membership application."},
                status=status.HTTP_409_CONFLICT,
            )
        application = serializer.save(user_id=user)
        return Response(
            MembershipApplicationSerializer(application).data,
            status=status.HTTP_201_CREATED,
        )
    missing_fields = missing_account_fields(user)
    if missing_fields:
        return Response(
            {
                "detail":"Complete your account profile before applying",
                "missing_fields": missing_fields,

            },
            status=status.HTTP_400_BAD_REQUEST,
        )

    applications = MembershipApplications.objects.filter(
        user_id=user,
    ).select_related('category_id', 'chapter_id').order_by('-submitted_at')
    return Response(MembershipApplicationSerializer(applications, many=True).data)


@api_view(['GET'])
@permission_classes([AllowAny])
def public_programmes(request):
    programmes = Programmes.objects.filter(
        end_date__gte=timezone.localdate(),
    ).order_by('start_date')
    return Response(PublicProgrammeSerializer(programmes, many=True).data)


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def user_programme_applications(request):
    user = _require_app_user(request)
    if request.method == 'POST':
        serializer = ProgrammeApplicationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        programme = get_object_or_404(
            Programmes,
            programme_id=serializer.validated_data['programme_id'].programme_id,
            end_date__gte=timezone.localdate(),
        )
        if ProgrammeApplications.objects.filter(user_id=user, programme_id=programme).exists():
            return Response(
                {"detail": "You have already applied to this programme."},
                status=status.HTTP_409_CONFLICT,
            )
        application = serializer.save(user_id=user, programme_id=programme)
        return Response(
            ProgrammeApplicationSerializer(application).data,
            status=status.HTTP_201_CREATED,
        )

    applications = ProgrammeApplications.objects.filter(
        user_id=user,
    ).select_related('programme_id').order_by('-application_date')
    return Response(ProgrammeApplicationSerializer(applications, many=True).data)


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def user_opportunity_applications(request):
    user = _require_app_user(request)
    if request.method == 'POST':
        serializer = OpportunityApplicationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        opportunity = get_object_or_404(
            Opportunities,
            saved_opp_id=serializer.validated_data['opportunity_id'].saved_opp_id,
            opportunity_date__lte=timezone.localdate(),
            deadline__gte=timezone.localdate(),
            approval_status='published',
        )
        if OpportunityApplications.objects.filter(
            user_id=user,
            opportunity_id=opportunity,
        ).exists():
            return Response(
                {"detail": "You have already applied for this opportunity."},
                status=status.HTTP_409_CONFLICT,
            )
        application = serializer.save(user_id=user)
        return Response(
            OpportunityApplicationSerializer(application).data,
            status=status.HTTP_201_CREATED,
        )

    applications = OpportunityApplications.objects.filter(
        user_id=user,
    ).select_related('opportunity_id').order_by('-application_date')
    return Response(OpportunityApplicationSerializer(applications, many=True).data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def admin_membership_applications(request):
    if not user_has_role(request.user, 'admin', 'manager'):
        raise PermissionDenied

    today = timezone.localdate()
    applications = MembershipApplications.objects.select_related(
        'user_id',
        'category_id',
        'chapter_id',
    ).order_by('-submitted_at')
    pending_count = applications.filter(
        status__in=('submitted', 'more_information'),
    ).count()
    active_members = Memberships.objects.filter(
        status='active',
        start_date__lte=today,
        end_date__gte=today,
    ).values('user_id').distinct().count()
    renewals_due = Memberships.objects.filter(
        status='active',
        end_date__gte=today,
        end_date__lte=today + timedelta(days=30),
    ).count()
    revenue = Payments.objects.filter(
        status='successful',
        payment_date__year=today.year,
    ).aggregate(total=Sum('amount'))['total'] or 0

    return Response({
        'summary': {
            'active_members': active_members,
            'pending_applications': pending_count,
            'renewals_due': renewals_due,
            'revenue_this_year': revenue,
        },
        'applications': AdminMembershipApplicationSerializer(
            applications.filter(status__in=('submitted', 'more_information')),
            many=True,
        ).data,
    })


@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def review_membership_application(request, application_id):
    if not user_has_role(request.user, 'admin', 'manager'):
        raise PermissionDenied

    application = get_object_or_404(
        MembershipApplications,
        application_id=application_id,
    )
    serializer = AdminMembershipApplicationSerializer(
        application,
        data=request.data,
        partial=True,
    )
    serializer.is_valid(raise_exception=True)
    updated_application = serializer.save(reviewed_at=timezone.now())
    AuditLogs.objects.create(
        user_id=request.user,
        action=(
            f"Membership application {application_id} status changed to "
            f"{updated_application.status}"
        ),
        entity_table='MembershipApplications',
    )
    return Response(AdminMembershipApplicationSerializer(updated_application).data)


def _require_admin(request: HttpRequest) -> Users:
    if not user_has_role(request.user, 'admin', 'manager'):
        raise PermissionDenied
    return request.user


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def admin_programmes(request):
    _require_admin(request)
    if request.method == 'POST':
        serializer = PublicProgrammeSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        programme = serializer.save()
        return Response(PublicProgrammeSerializer(programme).data, status=status.HTTP_201_CREATED)
    programmes = Programmes.objects.all().order_by('-start_date')
    return Response(PublicProgrammeSerializer(programmes, many=True).data)


@api_view(['PATCH', 'DELETE'])
@permission_classes([IsAuthenticated])
def admin_programme_detail(request, programme_id):
    _require_admin(request)
    programme = get_object_or_404(Programmes, programme_id=programme_id)
    if request.method == 'DELETE':
        programme.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
    serializer = PublicProgrammeSerializer(programme, data=request.data, partial=True)
    serializer.is_valid(raise_exception=True)
    serializer.save()
    return Response(PublicProgrammeSerializer(serializer.instance).data)


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def admin_events(request):
    _require_admin(request)
    if request.method == 'POST':
        serializer = EventSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        event = serializer.save()
        return Response(EventSerializer(event).data, status=status.HTTP_201_CREATED)
    events = Events.objects.all().order_by('-posted_date')
    return Response(EventSerializer(events, many=True).data)


@api_view(['PATCH', 'DELETE'])
@permission_classes([IsAuthenticated])
def admin_event_detail(request, event_id):
    _require_admin(request)
    event = get_object_or_404(Events, event_id=event_id)
    if request.method == 'DELETE':
        event.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
    serializer = EventSerializer(event, data=request.data, partial=True)
    serializer.is_valid(raise_exception=True)
    serializer.save()
    return Response(EventSerializer(serializer.instance).data)


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def admin_opportunities(request):
    user = _require_admin(request)
    if request.method == 'POST':
        serializer = OpportunitySerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        opportunity = serializer.save(
            user_id=user,
            approved_by=user.username,
        )
        return Response(OpportunitySerializer(opportunity).data, status=status.HTTP_201_CREATED)
    opportunities = Opportunities.objects.all().select_related('user_id').order_by('-opportunity_date')
    return Response(OpportunitySerializer(opportunities, many=True).data)


@api_view(['PATCH', 'DELETE'])
@permission_classes([IsAuthenticated])
def admin_opportunity_detail(request, opportunity_id):
    user = _require_admin(request)
    opportunity = get_object_or_404(Opportunities, saved_opp_id=opportunity_id)
    if request.method == 'DELETE':
        opportunity.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
    serializer = OpportunitySerializer(opportunity, data=request.data, partial=True)
    serializer.is_valid(raise_exception=True)
    opportunity = serializer.save(
        approved_by=opportunity.approved_by or user.username,
    )
    return Response(OpportunitySerializer(opportunity).data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def register_for_event(request, event_id):
    user = _require_app_user(request)
    event = get_object_or_404(
        Events,
        event_id=event_id,
        deadline__gte=timezone.localdate(),
    )
    serializer = EventRegistrationDetailsSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    details = serializer.validated_data
    registration = EventRegistration.objects.filter(
        user_id=user,
        event_id=event,
    ).order_by('registration_id').first()
    created = registration is None
    if created:
        registration = EventRegistration.objects.create(
            user_id=user,
            event_id=event,
            **details,
        )
    else:
        for field, value in details.items():
            setattr(registration, field, value)
        registration.save(update_fields=list(details))
    return Response(
        EventRegistrationSerializer(registration).data,
        status=status.HTTP_201_CREATED if created else status.HTTP_200_OK,
    )


@api_view(['GET','POST'])
@permission_classes([IsAuthenticated])

def admin_news(request):
    user = _require_admin(request)

    if request.method == 'POST':
        serializer = NewsPostSerializer(data = request.data)
        serializer.is_valid(raise_exception=True)

        news_post = serializer.save(author_id = user)

        return Response(
            NewsPostSerializer(news_post).data,
            status = status.HTTP_201_CREATED,
        )

    news_post = NewsPosts.objects.select_related('author_id').order_by(
        '-publication_date',
        '-news_id',
    )

    return Response(NewsPostSerializer(news_post, many = True).data)


@api_view(['PATCH', 'DELETE'])
@permission_classes([IsAuthenticated])
def admin_news_detail(request, news_id):
    _require_admin(request)

    news_post = get_object_or_404(
        NewsPosts,
        news_id = news_id,
    )

    if request.method == 'DELETE':
        news_post.delete()
        return Response(status= status.HTTP_204_NO_CONTENT)

    serializer = NewsPostSerializer(
        news_post,
        data = request.data,
        partial = True,
    )

    serializer.is_valid(raise_exception= True)
    news_post = serializer.save()

    return Response(NewsPostSerializer(news_post).data)



@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def admin_membership_categories(request):
    _require_admin(request)

    if request.method == 'POST':
        serializer = MembershipCategorySerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        category = serializer.save()
        return Response(
            MembershipCategorySerializer(category).data,
            status=status.HTTP_201_CREATED,
        )

    categories = MembershipCategories.objects.order_by('category_name')
    return Response(
        MembershipCategorySerializer(categories, many=True).data
    )


@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def admin_membership_category_detail(request, category_id):
    _require_admin(request)
    category = get_object_or_404(
        MembershipCategories,
        category_id=category_id,
    )
    serializer = MembershipCategorySerializer(
        category,
        data=request.data,
        partial=True,
    )
    serializer.is_valid(raise_exception=True)
    category = serializer.save()
    return Response(MembershipCategorySerializer(category).data)


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def admin_memberships(request):
    _require_admin(request)

    if request.method == 'POST':
        serializer = AdminMembershipSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        membership = serializer.save()
        return Response(
            AdminMembershipSerializer(membership).data,
            status=status.HTTP_201_CREATED,
        )

    memberships = (
        Memberships.objects
        .select_related('user_id', 'category_id')
        .order_by('-start_date')
    )
    users = Users.objects.order_by(
        'last_name',
        'first_name',
        'username',
    ).values(
        'id',
        'first_name',
        'last_name',
        'username',
        'email',
    )
    categories = MembershipCategories.objects.order_by('category_name')

    return Response({
        'memberships': AdminMembershipSerializer(
            memberships,
            many=True,
        ).data,
        'users': list(users),
        'categories': MembershipCategorySerializer(
            categories,
            many=True,
        ).data,
    })                      


def missing_account_fields(user):
    missing = []

    for field in ('first_name', 'last_name', 'phone_number', 'address', 'country'):
        if not getattr(user, field).strip():
            missing.append(field)

    if user.account_type == 'partner':
        if not user.institution.strip():
            missing.append('institution')
    elif not user.cv:
        missing.append('cv')

    return missing




def _message_json(message):
    return {
        "id": message.id,
        "sender_id": message.sender_id,
        "recipient_id": message.recipient_id,
        "body": message.body,
        "sent_at": message.sent_at.isoformat(),
        "read_at": message.read_at.isoformat() if message.read_at else None,
    }


def _notification_json(notification):
    return {
        "id": notification.id,
        "title": notification.title,
        "body": notification.body,
        "link": notification.link,
        "created_at": notification.created_at.isoformat(),
        "read_at": notification.read_at.isoformat() if notification.read_at else None,
        "message_id": notification.message_id,
    }


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def member_search(request):
    query = request.query_params.get("q", "").strip()

    if len(query) < 2:
        return Response([])

    members = (
        Users.objects.filter(is_active=True)
        .filter(
            Q(first_name__icontains=query)
            | Q(last_name__icontains=query)
            | Q(username__icontains=query)
        )
        .exclude(pk=request.user.pk)
        .order_by("first_name", "last_name")[:20]
    )

    return Response([
        {
            "id": member.id,
            "name": member.get_full_name() or member.username,
        }
        for member in members
    ])


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def user_conversations(request):
    recent_messages = (
        DirectMessage.objects.filter(
            Q(sender=request.user) | Q(recipient=request.user)
        )
        .select_related("sender", "recipient")
        .order_by("-sent_at")
    )
    conversations = {}

    for message in recent_messages.iterator(chunk_size=200):
        other_member = (
            message.recipient
            if message.sender_id == request.user.id
            else message.sender
        )
        if other_member.id in conversations:
            continue

        unread_count = DirectMessage.objects.filter(
            sender=other_member,
            recipient=request.user,
            read_at__isnull=True,
        ).count()
        conversations[other_member.id] = {
            "member": {
                "id": other_member.id,
                "name": other_member.get_full_name() or other_member.username,
            },
            "last_message": message.body,
            "last_sent_at": message.sent_at.isoformat(),
            "unread_count": unread_count,
        }
        if len(conversations) == 50:
            break

    return Response(list(conversations.values()))


@api_view(["GET", "POST"])
@permission_classes([IsAuthenticated])
def direct_messages(request):
    if request.method == "GET":
        other_id = request.query_params.get("with")

        try:
            other_id = int(other_id)
        except (TypeError, ValueError):
            return Response(
                {"detail": "Provide a valid member ID in the 'with' parameter."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        other_member = get_object_or_404(Users, pk=other_id, is_active=True)

        conversation = DirectMessage.objects.filter(
            Q(sender=request.user, recipient=other_member)
            | Q(sender=other_member, recipient=request.user)
        ).order_by("-sent_at")[:100]

        messages = list(reversed(conversation))
        unread_ids = [
            message.id
            for message in messages
            if message.recipient_id == request.user.id and message.read_at is None
        ]

        if unread_ids:
            read_at = timezone.now()
            DirectMessage.objects.filter(
                id__in=unread_ids,
                recipient=request.user,
                read_at__isnull=True,
            ).update(read_at=read_at)
            InAppNotification.objects.filter(
                recipient=request.user,
                message_id__in=unread_ids,
                read_at__isnull=True,
            ).update(read_at=read_at)

            for message in messages:
                if message.id in unread_ids:
                    message.read_at = read_at

        return Response([_message_json(message) for message in messages])

    recipient_id = request.data.get("recipient_id")
    body = request.data.get("body")

    try:
        recipient_id = int(recipient_id)
    except (TypeError, ValueError):
        return Response(
            {"detail": "Provide a valid recipient_id."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if not isinstance(body, str) or not body.strip():
        return Response(
            {"detail": "Message body cannot be empty."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    body = body.strip()
    if len(body) > 5000:
        return Response(
            {"detail": "Messages cannot exceed 5000 characters."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    recipient = get_object_or_404(Users, pk=recipient_id, is_active=True)

    if recipient.pk == request.user.pk:
        return Response(
            {"detail": "You cannot send a message to yourself."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    message = DirectMessage.objects.create(
        sender=request.user,
        recipient=recipient,
        body=body,
    )

    notification = InAppNotification.objects.create(
        recipient=recipient,
        title=f"New message from {request.user.get_full_name() or request.user.username}",
        body=body[:500],
        link="/messages",
        message=message,
    )

    return Response(
        {
            "message": _message_json(message),
            "notification": _notification_json(notification),
        },
        status=status.HTTP_201_CREATED,
    )


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def my_notifications(request):
    notifications = InAppNotification.objects.filter(
        recipient=request.user
    ).order_by("-created_at")[:50]

    unread_count = InAppNotification.objects.filter(
        recipient=request.user,
        read_at__isnull=True,
    ).count()

    return Response({
        "unread_count": unread_count,
        "results": [_notification_json(item) for item in notifications],
    })


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def mark_notification_read(request, notification_id):
    notification = get_object_or_404(
        InAppNotification,
        pk=notification_id,
        recipient=request.user,
    )

    if notification.read_at is None:
        notification.read_at = timezone.now()
        notification.save(update_fields=["read_at"])

    return Response(_notification_json(notification))