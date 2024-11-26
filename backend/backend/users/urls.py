from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .apis import (
    AddUserToGroupView,
    AddUsersToGroupView,
    GroupViewSet,
    IsAdminView,
    RegisterApi,
    RemoveUserFromGroupView,
    UpdateUserGroupsView,
    UserGroupsListView,
    VerifyEmailApi,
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
    path('is-admin/', IsAdminView.as_view(), name='is-admin'),
    
    path('add-to-group/', AddUserToGroupView.as_view(), name='add-user-to-group'),
    path('remove-from-group/', RemoveUserFromGroupView.as_view(), name='remove-user-from-group'),
    path('<int:user_id>/groups/', UserGroupsListView.as_view(), name='user-groups-list'),
    path('add-users-to-group/', AddUsersToGroupView.as_view(), name='add-users-to-group'),

    path('', include(router.urls)),
]
