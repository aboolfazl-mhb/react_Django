from rest_framework import serializers, status
from rest_framework.response import Response
from rest_framework.views import APIView

from backend.api.mixins import AdminApiMixin
from backend.videos.selectors.folder import (
    get_all_folders,
    get_url_link_by_folder_name,
)
from backend.videos.services.folder import update_or_create_folder_video


class FolderUrlAPIView(AdminApiMixin, APIView):
    class OutputFolderSerializer(serializers.Serializer):
        folder_name = serializers.CharField(required=True)
        url_link = serializers.URLField(required=True)

    class InputFolderSerializer(serializers.Serializer):
        url_link = serializers.URLField(required=True)
        folder_name = serializers.CharField(required=True)

    def get(self, request, *args, **kwargs):
        """
        Get all folders.
        """
        folder_name = self.request.query_params.get('folder_name', None)
        if folder_name:
            folder = get_url_link_by_folder_name(folder_name)
        else:
            folder = get_all_folders()
        serializer = self.OutputFolderSerializer(folder, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)
    
    def post(self, request, *args, **kwargs):
        """
        Update a folder.
        """
        serializer = self.InputFolderSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
            
        update_or_create_folder_video(
            url_link=serializer.validated_data.get('url_link'),
            folder_name=serializer.validated_data.get('folder_name')
        )
        return Response({'message': 'Folder updated successfully.'}, status=status.HTTP_200_OK)
    