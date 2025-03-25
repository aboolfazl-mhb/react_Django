from django.contrib import admin
from django.conf import settings
from django.urls import path, include
from django.conf.urls.static import static
from django.contrib.auth import views as auth_views

from drf_spectacular.views import (
    SpectacularAPIView,
    SpectacularRedocView,
    SpectacularSwaggerView,
)

from config.api import CustomPasswordResetCompleteView

urlpatterns = [
    # path("schema/", SpectacularAPIView.as_view(api_version="v1"), name="schema"),
    # path("", SpectacularSwaggerView.as_view(url_name="schema"), name="swagger-ui"),
    # path("redoc/", SpectacularRedocView.as_view(url_name="schema"), name="redoc"),
    path('config-admin-setting/', admin.site.urls),
    path('api/', include(('backend.api.urls', 'api'))),
    path('password-reset/', auth_views.PasswordResetView.as_view(), name='password_reset'),
    path('password-reset/done/', auth_views.PasswordResetDoneView.as_view(), name='password_reset_done'),
    path('password-reset-confirm/<uidb64>/<token>/', auth_views.PasswordResetConfirmView.as_view(), name='password_reset_confirm'),
    path('password-reset-complete/', CustomPasswordResetCompleteView.as_view(), name='password_reset_complete'),
    # path('password-reset-complete/', auth_views.PasswordResetCompleteView.as_view(), name='password_reset_complete'),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
