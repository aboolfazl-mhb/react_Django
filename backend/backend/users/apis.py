from django.contrib.auth.models import Group
from django.core.validators import MinLengthValidator
from drf_spectacular.utils import extend_schema
from rest_framework import serializers, status, viewsets
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken

from backend.api.mixins import ApiAuthMixin
from backend.users.models import BaseUser
from backend.users.services import register, send_mail_verify, verify_email

from .models import BaseUser, Group
from .serializers import (
    GroupSerializer,
    MultipleUsersToGroupSerializer,
    RemoveUsersFromGroupSerializer,
    UpdateUserGroupsSerializer,
    UserGroupsListSerializer,
    UserListSerializer,
)


class AddUsersToGroupView(APIView):
    def post(self, request):
        if not request.user.is_admin:
            return Response({"error": "You do not have permission to perform this action."},
                            status=status.HTTP_403_FORBIDDEN)

        serializer = MultipleUsersToGroupSerializer(data=request.data)
        if serializer.is_valid():
            user_ids = serializer.validated_data["user_ids"]
            group = Group.objects.get(id=serializer.validated_data["group_id"])

            users = BaseUser.objects.filter(id__in=user_ids)
            for user in users:
                user.groups.add(group)

            return Response(
                {"message": f"Users added to group '{group.name}' successfully."},
                status=status.HTTP_200_OK
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class AddUserToGroupView(ApiAuthMixin, APIView):
    def post(self, request):
        if not request.user.is_admin:
            return Response({"error": "You do not have permission to perform this action."},
                            status=status.HTTP_403_FORBIDDEN)

        serializer = UserGroupSerializer(data=request.data)
        if serializer.is_valid():
            user = BaseUser.objects.get(id=serializer.validated_data["user_id"])
            group = Group.objects.get(id=serializer.validated_data["group_id"])
            user.groups.add(group)
            return Response({"message": "User added to group successfully."}, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class RemoveUsersFromGroupView(ApiAuthMixin, APIView):
    def post(self, request):
        if not request.user.is_admin:
            return Response({"error": "You do not have permission to perform this action."},
                            status=status.HTTP_403_FORBIDDEN)

        serializer = RemoveUsersFromGroupSerializer(data=request.data)
        if serializer.is_valid():
            group = serializer.validated_data["group_id"]
            user_id_list = serializer.validated_data["user_ids"]

            users = BaseUser.objects.filter(id__in=user_id_list)
            for user in users:
                user.groups.remove(group)

            return Response({"message": "Users removed from group successfully."}, status=status.HTTP_200_OK)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
class UserGroupsListView(ApiAuthMixin, APIView):
    def get(self, request, user_id):
        try:
            user = BaseUser.objects.get(id=user_id)
        except BaseUser.DoesNotExist:
            return Response({"error": "User not found."}, status=status.HTTP_404_NOT_FOUND)

        serializer = UserGroupsListSerializer(user)
        return Response(serializer.data, status=status.HTTP_200_OK)

class GroupUsersListView(ApiAuthMixin, APIView):
    def get(self, request, group_id):
        try:
            group = Group.objects.get(id=group_id)
        except Group.DoesNotExist:
            return Response({"error": "Group not found."}, status=status.HTTP_404_NOT_FOUND)

        users = group.users.all()
        serializer = UserListSerializer(users, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)
    
class RegisterApi(APIView):
    class InputRegisterSerializer(serializers.Serializer):
        email = serializers.EmailField(max_length=255)
        password = serializers.CharField(
                validators=[
                        MinLengthValidator(limit_value=5)
                    ]
                )
        confirm_password = serializers.CharField(max_length=255)
        name = serializers.CharField(max_length=255)
        last_name = serializers.CharField(max_length=255)
        
        def validate_email(self, email):
            if BaseUser.objects.filter(email=email).exists():
                raise serializers.ValidationError("email Already Taken")
            return email

        def validate(self, data):
            if not data.get("password") or not data.get("confirm_password"):
                raise serializers.ValidationError("Please fill password and confirm password")
            
            if data.get("password") != data.get("confirm_password"):
                raise serializers.ValidationError("confirm password is not equal to password")
            return data


    class OutPutRegisterSerializer(serializers.ModelSerializer):
        class Meta:
            model = BaseUser 
            fields = ("email", "created_at", "updated_at")

    @extend_schema(request=InputRegisterSerializer, responses=OutPutRegisterSerializer)
    def post(self, request):
        serializer = self.InputRegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        # try:
        user = register(
            email=serializer.validated_data.get("email"),
            password=serializer.validated_data.get("password"),
            last_name=serializer.validated_data.get("last_name"),
            name=serializer.validated_data.get("name"),
        )
        # except Exception as ex:
        #     return Response(
        #             f"Database Error {ex}",
        #             status=status.HTTP_400_BAD_REQUEST
        #             )
        return Response(self.OutPutRegisterSerializer(user, context={"request":request}).data)


class VerifyEmailApi(APIView):
    class InputVerifySerializer(serializers.Serializer):
        email = serializers.EmailField(max_length=255)
        verification_code = serializers.CharField(max_length=5, default=0)

    class OutputSerializer(serializers.Serializer):
        access = serializers.CharField()

    @extend_schema(request=InputVerifySerializer, responses=OutputSerializer)
    def post(self, request):
        serializer = self.InputVerifySerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        email = serializer.validated_data['email']
        code = serializer.validated_data['verification_code']
        user = BaseUser.objects.get(email=email)
        if code == 0:
            code = send_mail_verify(email=user.email)
            user.verification_code = code
            user.save()
            return Response({'message': 'A verification code has been sent to your email.'})

        # Check verification status
        is_verified = verify_email(user=user, verify_code=code)
        if is_verified:
            # Create tokens if verification is successful
            refresh = RefreshToken.for_user(user)
            output_data = {
                'access': str(refresh.access_token),
            }
            output_serializer = self.OutputSerializer(data=output_data)
            output_serializer.is_valid(raise_exception=True)
            return Response(output_serializer.data)
        else:
            return Response({'message': 'The verification code is invalid or has expired.'}, status=status.HTTP_400_BAD_REQUEST)

class GroupViewSet(viewsets.ModelViewSet):
    queryset = Group.objects.all()
    serializer_class = GroupSerializer

class UpdateUserGroupsView(APIView):
    def post(self, request):
        serializer = UpdateUserGroupsSerializer(data=request.data)
        if serializer.is_valid():
            user_id = serializer.validated_data["user_id"]
            group_ids = serializer.validated_data["group_ids"]

            user = BaseUser.objects.get(id=user_id)
            groups = Group.objects.filter(id__in=group_ids)
            user.groups.set(groups)
            return Response(
                {"message": "User groups updated successfully."},
                status=status.HTTP_200_OK
            )

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class IsAdminView(ApiAuthMixin, APIView):
    def get(self, request):
        return Response({"is_admin": request.user.is_admin}, status=status.HTTP_200_OK)