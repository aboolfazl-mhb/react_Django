from drf_spectacular.utils import extend_schema
from rest_framework import serializers, status
from rest_framework.response import Response
from rest_framework.views import APIView

from backend.api.mixins import ApiAuthMixin, AdminApiMixin

from backend.videos.services.pages import update_link_videos
from backend.videos.models import Pages

from backend.videos.selectors.pages import get_all_pages, get_page_by_slug

class PagesAPIView(ApiAuthMixin, APIView):
    class OutputPagesSerializer(serializers.ModelSerializer):
        class Meta:
            model = Pages
            fields = (
                "id",
                "title",
                "slug",
                "content",
            )
    # @extend_schema(
    #     tags=["pages"],
    #     summary="Get all pages",
    #     description="Get all pages",
    #     responses={200: OutputPagesSerializer(many=True)},
    # )
    def get(self, request, *args, **kwargs):
        """
        Get all pages.
        """
        page_slug = self.request.query_params.get('page_slug', None)
        if page_slug:
            pages = get_page_by_slug(page_slug)
        else:
            pages = get_all_pages()
        serializer = self.OutputPagesSerializer(pages, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)
    
class PagesUpdateAPIView(AdminApiMixin, APIView):
    class InputPagesSerializer(serializers.Serializer):
        video_url = serializers.URLField(required=True)
        video_title = serializers.CharField(required=True)
    
    # @extend_schema(
    #     tags=["pages"],
    #     summary="Update a page",
    #     description="Update a page",
    #     request=InputPagesSerializer,
    #     responses={200: OutputPagesSerializer},
    # )
    def put(self, request, *args, **kwargs):
        """
        Update a page.
        """
        page_slug = kwargs.get('page_slug')
        page = get_page_by_slug(page_slug)
        if not page:
            return Response({"detail": "Page not found."}, status=status.HTTP_404_NOT_FOUND)
        
        serializer = self.InputPagesSerializer(page, data=request.data)
        if serializer.is_valid():
            url_data = {
                "video_url": serializer.validated_data.get('video_url'),
                "video_title": serializer.validated_data.get('video_title'),
            }
            update_link_videos(url_data=url_data, page_slug=page_slug)
            return Response(status=status.HTTP_204_NO_CONTENT)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)