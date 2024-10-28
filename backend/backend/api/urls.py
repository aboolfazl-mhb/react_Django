from django.urls import path, include

urlpatterns = [
    path('auth/', include(('backend.authentication.urls', 'auth'))),
    path('users/', include(('backend.users.urls', 'users'))),
]
