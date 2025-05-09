from rest_framework import serializers, status
from rest_framework.response import Response
from rest_framework.views import APIView

from backend.api.mixins import ApiAuthMixin
from backend.videos.services.video_viewed import (
    get_unviewed_videos,
    mark_video_as_viewed,
)


class UserVideoUnViewedAPIView(ApiAuthMixin, APIView):
    class OutputUserVideoViewSerializer(serializers.Serializer):
        id = serializers.IntegerField()
        url_link = serializers.URLField()
        title = serializers.CharField()

    def get(self, request, *args, **kwargs):
        """
        Get the list of videos that have not been viewed by the user.
        
        Args:
            page: The page where the video was viewed
        """
        page_slug = kwargs.get('page_slug')
        unviewed_videos = get_unviewed_videos(user=request.user, page_slug=page_slug)
        if not unviewed_videos:
            return Response({"message": "No unviewed videos found"}, status=status.HTTP_404_NOT_FOUND)
        serializer = self.OutputUserVideoViewSerializer(unviewed_videos)
        return Response(serializer.data, status=status.HTTP_200_OK)
    

class UserVideoViewedAPIView(ApiAuthMixin, APIView):
    class InputUserVideoViewSerializer(serializers.Serializer):
        video_id = serializers.IntegerField()

    def post(self, request, *args, **kwargs):
        """
        Mark a video as viewed by a user for a specific page.
        
        Args:
            page: The page where the video was viewed
            video: The video that was viewed
        """
        serializer = self.InputUserVideoViewSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        page_slug = kwargs.get('page_slug')
        video_id = serializer.validated_data.get('video_id')
        
        mark_video_as_viewed(
            user=request.user,
            video_id=video_id,
            page_slug=page_slug
        )
        
        return Response({"message": "Video marked as viewed"}, status=status.HTTP_200_OK)