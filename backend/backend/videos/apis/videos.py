from rest_framework import serializers, status
from rest_framework.response import Response
from rest_framework.views import APIView

from backend.api.mixins import ApiAuthMixin
from backend.videos.selectors.videos import (
    get_all_videos,
)


class VideosAPIView(ApiAuthMixin, APIView):
    class OutputUserVideoViewSerializer(serializers.Serializer):
        id = serializers.IntegerField()
        url_link = serializers.URLField()
        title = serializers.CharField()
        slug = serializers.SlugField()

    def get(self, request, *args, **kwargs):
        """
        Get the list of videos that have not been viewed by the user.
        
        Args:
            page: The page where the video was viewed
        """
        videos = get_all_videos()
        if not videos:
            return Response({"message": "No unviewed videos found"}, status=status.HTTP_404_NOT_FOUND)
        serializer = self.OutputUserVideoViewSerializer(videos, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)