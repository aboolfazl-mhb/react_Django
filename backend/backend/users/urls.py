from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .apis import (
    GroupViewSet,
    RegisterApi,
    UpdateUserGroupsView,
    VerifyEmailApi,
    IsAdminView,
)

router = DefaultRouter()
router.register(r'groups', GroupViewSet)

urlpatterns = [
]

urlpatterns = [
    path('register/', RegisterApi.as_view(),name="register"),
    path('verify-email/', VerifyEmailApi.as_view(), name='verify-email'),
    path('update-user-groups/', UpdateUserGroupsView.as_view(), name='update-user-groups'),
    path('is-admin/', IsAdminView.as_view(), name='is-admin'),
    path('', include(router.urls)),
]
