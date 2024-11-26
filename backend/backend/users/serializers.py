from rest_framework import serializers
from .models import Group, BaseUser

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