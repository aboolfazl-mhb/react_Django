from django.db import transaction

from .models import BaseUser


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

    return user
