from django.contrib.auth.models import Group
from rest_framework import serializers

from .models import BaseUser

class MultipleUsersToGroupSerializer(serializers.Serializer):
    user_ids = serializers.CharField()
    group_id = serializers.IntegerField()

    def validate(self, attrs):
        user_ids_str = attrs.get("user_ids")
        group_id = attrs.get("group_id")

        try:
            user_ids = [int(uid.strip()) for uid in user_ids_str.split(',') if uid.strip().isdigit()]
        except ValueError:
            raise serializers.ValidationError("Invalid user_ids format. Ensure they are integers separated by commas.")

        try:
            Group.objects.get(id=group_id)
        except Group.DoesNotExist:
            raise serializers.ValidationError("Group does not exist.")

        invalid_users = [uid for uid in user_ids if not BaseUser.objects.filter(id=uid).exists()]
        if invalid_users:
            raise serializers.ValidationError(f"Invalid user IDs: {invalid_users}")

        attrs['user_ids'] = user_ids
        return attrs

class RemoveUsersFromGroupSerializer(serializers.Serializer):
    user_ids = serializers.CharField()  # چند کاربر با کاما جدا شده
    group_id = serializers.IntegerField()

    def validate(self, attrs):
        user_ids = attrs.get("user_ids")
        group_id = attrs.get("group_id")

        # بررسی وجود گروه
        try:
            group = Group.objects.get(id=group_id)
        except Group.DoesNotExist:
            raise serializers.ValidationError({"group_id": "Group does not exist."})

        user_id_list = user_ids.split(',')
        invalid_users = []
        for user_id in user_id_list:
            try:
                BaseUser.objects.get(id=user_id)
            except BaseUser.DoesNotExist:
                invalid_users.append(user_id)

        if invalid_users:
            raise serializers.ValidationError({"user_ids": f"Users not found: {', '.join(invalid_users)}"})

        attrs["user_id_list"] = user_id_list  # اضافه کردن لیست کاربران برای استفاده بعدی
        attrs["group"] = group  # اضافه کردن گروه برای استفاده بعدی
        return attrs

class UserGroupsListSerializer(serializers.ModelSerializer):
    groups = serializers.SerializerMethodField()

    class Meta:
        model = BaseUser
        fields = ['id', 'email', 'name', 'last_name', 'groups']

    def get_groups(self, obj):
        return [group.name for group in obj.groups.all()]

class GroupSerializer(serializers.ModelSerializer):
    class Meta:
        model = Group
        fields = '__all__'


class UpdateUserGroupsSerializer(serializers.Serializer):
    user_id = serializers.IntegerField()
    group_ids = serializers.ListField(
        child=serializers.IntegerField(),
        allow_empty=True
    )

    def validate(self, attrs):
        user_id = attrs.get("user_id")
        group_ids = attrs.get("group_ids")

        try:
            BaseUser.objects.get(id=user_id)
        except BaseUser.DoesNotExist:
            raise serializers.ValidationError("User does not exist.")

        invalid_groups = [gid for gid in group_ids if not Group.objects.filter(id=gid).exists()]
        if invalid_groups:
            raise serializers.ValidationError(f"Invalid group IDs: {invalid_groups}")

        return 
    
class UserListSerializer(serializers.ModelSerializer):
    groups = serializers.SlugRelatedField(
        many=True,
        read_only=True,
        slug_field='name'
    )
    class Meta:
        model = BaseUser
        fields = ['id', 'email', 'name', 'last_name', 'groups']