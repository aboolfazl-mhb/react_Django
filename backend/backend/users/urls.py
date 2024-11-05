from django.urls import path
from .apis import RegisterApi, VerifyEmailApi


urlpatterns = [
    path('register/', RegisterApi.as_view(),name="register"),
    path('verify-email/', VerifyEmailApi.as_view(), name='verify-email'),

]
