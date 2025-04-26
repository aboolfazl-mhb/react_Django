from rest_framework import serializers, status
from rest_framework.response import Response
from rest_framework.views import APIView

from backend.api.mixins import AdminApiMixin, ApiAuthMixin
from backend.cards.models import Deck
from backend.videos.models import DeckVideos, Videos
from backend.videos.services.deck import add_deck_video


class UpdateDeckVideoAPIView(ApiAuthMixin, AdminApiMixin, APIView):
    """
    API to update a deck video.
    """

    class UpdateDeckVideoInputSerializer(serializers.Serializer):
        """
        Serializer for the request data.
        """
        video_url = serializers.URLField(required=True)
        deck_id = serializers.CharField(required=True)

    def post(self, request):
        """
        Update a deck video.
        """
        serializer = self.UpdateDeckVideoInputSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        video_url = serializer.validated_data.get("video_url")
        deck_id = serializer.validated_data.get("deck_id")

        try:
            add_deck_video(deck_id=deck_id, video_url=video_url)
            return Response({"message": "Deck video updated successfully."}, status=status.HTTP_200_OK)
        except Deck.DoesNotExist:
            return Response({"error": "Deck not found."}, status=status.HTTP_404_NOT_FOUND)
        except Videos.DoesNotExist:
            return Response({"error": "Video not found."}, status=status.HTTP_404_NOT_FOUND)
        except DeckVideos.DoesNotExist:
            return Response({"error": "Deck video not found."}, status=status.HTTP_404_NOT_FOUND)