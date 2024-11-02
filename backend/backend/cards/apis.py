# views.py
from django.db.models import Q
from drf_spectacular.utils import extend_schema
from rest_framework import serializers, status, viewsets
from rest_framework.response import Response
from rest_framework.views import APIView

from backend.api.mixins import ApiAuthMixin
from backend.cards.services import upload_xls

from .models import Card, Deck
from .serializers import CardSerializer, DeckSerializer


class DeckViewSet(ApiAuthMixin, viewsets.ModelViewSet):
    queryset = Deck.objects.all()
    serializer_class = DeckSerializer

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    def get_queryset(self):
        return Deck.objects.filter(user=self.request.user)


class CardViewSet(ApiAuthMixin, viewsets.ModelViewSet):
    serializer_class = CardSerializer

    def get_queryset(self):
        deck_id = self.kwargs.get('deck_id')
        return Card.objects.filter(
            Q(deck_id=deck_id) & (
                Q(deck__user=self.request.user) | Q(deck__is_all=True)
            )
        )
    
class UploadFileApi(APIView):
    class InputSerializer(serializers.Serializer):
        excel_file = serializers.FileField()
        deck_name = serializers.CharField(max_length=255)

    @extend_schema(
        request=InputSerializer,
    )
    def post(self, request):
        serializer = self.InputSerializer(data=request.data)
        if serializer.is_valid():
            file_uploaded = serializer.validated_data['excel_file']
            content_type = file_uploaded.content_type

            valid_excel_types = [
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",  # .xlsx
                "application/vnd.ms-excel"  # .xls
            ]
            if content_type not in valid_excel_types:
                return Response({"error": "The uploaded file must be an Excel file (.xlsx or .xls)."}, 
                                status=status.HTTP_400_BAD_REQUEST)

            deck_name = serializer.validated_data['deck_name']
            user = self.request.user

            upload_xls(file_uploaded, deck_name, user)
            response = (
                "Your upload was successful!"
                f"You have uploaded the file '{file_uploaded.name}' of type '{content_type}'." 
            )

            return Response(response, status=status.HTTP_201_CREATED)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

