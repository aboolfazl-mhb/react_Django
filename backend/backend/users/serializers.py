from django.contrib.auth.models import Group
from rest_framework import serializers

from .models import BaseUser


class UserGroupSerializer(serializers.Serializer):
    user_id = serializers.IntegerField()
    group_id = serializers.IntegerField()

    def validate(self, attrs):
        user_id = attrs.get("user_id")
        group_id = attrs.get("group_id")

        try:
            BaseUser.objects.get(id=user_id)
        except BaseUser.DoesNotExist:
            raise serializers.ValidationError("User does not exist.")

        try:
            Group.objects.get(id=group_id)
        except Group.DoesNotExist:
            raise serializers.ValidationError("Group does not exist.")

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

        return attrs