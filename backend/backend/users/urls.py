from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .apis import (
    AddUsersToGroupView,
    GroupUsersListView,
    GroupViewSet,
    IsAdminView,
    RegisterApi,
    RemoveUsersFromGroupView,
    UpdateUserGroupsView,
    UserGroupsListView,
    VerifyEmailApi,
    UserList,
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
    
    path('add-to-group/', AddUsersToGroupView.as_view(), name='add-user-to-group'),
    path('remove-from-group/', RemoveUsersFromGroupView.as_view(), name='remove-user-from-group'),
    path('<int:user_id>/groups/', UserGroupsListView.as_view(), name='user-groups-list'),
    path('add-users-to-group/', AddUsersToGroupView.as_view(), name='add-users-to-group'),
    path('groups/<int:group_id>/users/', GroupUsersListView.as_view(), name='group-users-list'),
    path('user-list/', UserList.as_view(), name='user-list'),
    path('', include(router.urls)),
]
