"""
URL configuration for config project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/6.1/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path
from api.recommendations import member_recommendations
from api.views import (
    current_user,
    csrf_token,
    dashboard,
    login_view,
    logout_view,
    public_chapters,
    membership_categories,
    public_events,
    public_news,
    public_opportunities,
    public_programmes,
    register_for_event,
    admin_membership_applications,
    review_membership_application,
    signup,
    user_membership_applications,
    user_programme_applications,
    user_profile,
    user_roles,
)

from api import views
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path("api/signup/", signup, name="signup"),
    path("api/login/", login_view, name="login"),
    path("api/logout/", logout_view, name="logout"),
    path("api/csrf/", csrf_token, name="csrf"),
    path("api/me/", current_user, name="current_user"),
    path("api/events/", public_events, name="public_events"),
    path("api/events/<int:event_id>/register/", register_for_event, name="register_for_event"),
    path("api/opportunities/", public_opportunities, name="public_opportunities"),
    path("api/programmes/", public_programmes, name="public_programmes"),
    path("api/news/", public_news, name="public_news"),
    path("api/membership-categories/", membership_categories, name="membership_categories"),
    path("api/chapters/", public_chapters, name="public_chapters"),
    path("api/membership-applications/", user_membership_applications, name="membership_applications"),
    path("api/programme-applications/", user_programme_applications, name="programme_applications"),
    path("api/opportunity-applications/", views.user_opportunity_applications, name="opportunity_applications"),
    path("api/admin/membership-applications/", admin_membership_applications, name="admin_membership_applications"),
    path(
        "api/admin/membership-applications/<int:application_id>/",
        review_membership_application,
        name="review_membership_application",
    ),
    path("api/admin/programmes/", views.admin_programmes, name="admin_programmes"),
    path("api/admin/programmes/<int:programme_id>/", views.admin_programme_detail, name="admin_programme_detail"),
    path("api/admin/events/", views.admin_events, name="admin_events"),
    path("api/admin/events/<int:event_id>/", views.admin_event_detail, name="admin_event_detail"),
    path("api/admin/opportunities/", views.admin_opportunities, name="admin_opportunities"),
    path("api/admin/opportunities/<int:opportunity_id>/", views.admin_opportunity_detail, name="admin_opportunity_detail"),
    path("admin/", admin.site.urls),
    path("", views.dashboard, name="dashboard"),
    path("profile/", views.user_profile, name="user_profile"),
    path("roles/", views.user_roles, name="user_roles"),
    path("memberships/", views.user_memberships, name="user_memberships"),
    path("opportunities/", views.user_opportunities, name="user_opportunities"),
    path("communications/", views.user_communications, name="user_communications"),
    path("payments/", views.user_payments, name="user_payments"),
    path("resources/", views.user_resources, name="user_resources"),
    path("news/", views.user_news_posts, name="user_news_posts"),
    path("events/", views.user_events, name="user_events"),
    path(
        "event-registrations/",
        views.user_event_registrations,
        name="user_event_registrations",
    ),
    path("audit-logs/", views.user_audit_logs, name="user_audit_logs"),
    path(
        "programme-applications/",
        views.user_programme_applications,
        name="user_programme_applications",
    ),
    path("api/admin/news/",views.admin_news,name="admin_news"),
    path("api/admin/news/<int:news_id>/",views.admin_news_detail,name="admin_news_details"),
    path("discount-codes/", views.user_discount_codes, name="user_discount_codes"),
    path("manage/users/", views.manage_users, name="manage_users"),
    path("manage/roles/", views.manage_roles, name="manage_roles"),
    path(
    "api/admin/membership-categories/",
    views.admin_membership_categories,
    name="admin_membership_categories",
),
    path(
        "api/admin/membership-categories/<int:category_id>/",
        views.admin_membership_category_detail,
        name="admin_membership_category_detail",
    ),
    path(
    "api/recommendations/",
    member_recommendations,
    name="member_recommendations",
),
path(
    "api/admin/memberships/",
    views.admin_memberships,
    name="admin_memberships",
),
path("api/members/", views.member_search, name="member_search"),
path("api/conversations/", views.user_conversations, name="user_conversations"),
path("api/messages/", views.direct_messages, name="direct_messages"),
path("api/notifications/", views.my_notifications, name="my_notifications"),
path(
    "api/notifications/<int:notification_id>/read/",
    views.mark_notification_read,
    name="mark_notification_read",
),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
