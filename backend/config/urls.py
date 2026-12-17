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
from api.views import (
    dashboard,
    signup,
    login_view,
    user_profile,
    user_roles,
    )

from api import views

urlpatterns = [
    path("api/signup/", signup, name="signup"),
    path("api/login",login_view, name ="login"),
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
    path("discount-codes/", views.user_discount_codes, name="user_discount_codes"),
    path("manage/users/", views.manage_users, name="manage_users"),
    path("manage/roles/", views.manage_roles, name="manage_roles"),
]
