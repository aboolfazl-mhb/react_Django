import random

from django.db import transaction
from .models import BaseUser
from django.core.mail import send_mail
from django.conf import settings

def send_mail_verify(*, email:str):
    verification_code = str(random.randint(10000, 99999))
    send_mail(
        'Email Verification',
        f'Your verification code is {verification_code}',
        settings.EMAIL_HOST_USER,  # From email
        [email],  # To email
        fail_silently=False,
    )
    return verification_code

def verify_email(*, user:BaseUser, verify_code:int) -> bool:
    status = False
    if verify_code == user.verification_code:
        user.is_active = True
        user.verification_code = ''
        user.save()
        status = True
    return status

def create_user(*, email:str, password:str, name:str, last_name:str) -> BaseUser:
    return BaseUser.objects.create_user(
        email=email,
        password=password,
        last_name=last_name,
        name=name,
    )

@transaction.atomic
def register(*, email:str, password:str, name:str, last_name:str) -> BaseUser:

    user = create_user(
        email=email,
        password=password,
        last_name=last_name,
        name=name,
    )
    
    verification_code = send_mail_verify(email=email)
    user.verification_code = verification_code
    user.save()

    return user
