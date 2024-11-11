from datetime import timedelta
from django.db.models import Q
from django.shortcuts import get_object_or_404
from django.utils import timezone
from django_filters.rest_framework import DjangoFilterBackend
from drf_spectacular.utils import extend_schema
from rest_framework import serializers, status, viewsets
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from backend.api.mixins import ApiAuthMixin
from backend.cards.services import upload_xls

from .models import Card, Deck, LightnerBox, LightnerBoxCard, StageInterval
from .serializers import (
    CardSerializer,
    DeckSerializer,
    LightnerBoxCardSerializer,
    LightnerBoxSerializer,
    ReviewCardSerializer,
)


class DeckViewSet(ApiAuthMixin, viewsets.ModelViewSet):
    queryset = Deck.objects.all()
    serializer_class = DeckSerializer

    def perform_create(self, serializer):
        deck = serializer.save(user=self.request.user)
        
        # ایجاد LightnerBox مرتبط با Deck
        lightner_box = LightnerBox.objects.create(user=self.request.user, deck=deck)
        
        # ایجاد StageInterval برای LightnerBox
        default_intervals = {
            1: timedelta(days=1),
            2: timedelta(days=2),
            3: timedelta(days=4),
            4: timedelta(days=7),
            5: timedelta(days=14),
            6: timedelta(days=30),
            7: timedelta(days=60),
            8: timedelta(days=120),
        }
        stage_intervals = [
            StageInterval(
                lightner_box=lightner_box,
                stage=stage,
                interval=interval
            ) for stage, interval in default_intervals.items()
        ]
        StageInterval.objects.bulk_create(stage_intervals)
        
        # ایجاد LightnerBoxCard برای تمام کارت‌های موجود در Deck
        cards = Card.objects.filter(deck=deck)
        lightner_box_cards = [
            LightnerBoxCard(
                lightner_box=lightner_box,
                card=card,
                stage=1,
                next_review=timezone.now()
            ) for card in cards
        ]
        LightnerBoxCard.objects.bulk_create(lightner_box_cards)

class CardViewSet(ApiAuthMixin, viewsets.ModelViewSet):
    serializer_class = CardSerializer

    def get_queryset(self):
        deck_id = self.request.GET.get('deck_id')
        return Card.objects.filter(
            Q(deck__id=deck_id) & Q(deck__user=self.request.user)
        )

    def perform_create(self, serializer):
        deck_id = self.request.data.get('deck_id')
        if not deck_id:
            raise serializers.ValidationError({"deck_id": "این فیلد الزامی است."})
        
        deck = get_object_or_404(Deck, id=deck_id)
        if deck.user != self.request.user:
            raise PermissionDenied("شما اجازه اضافه کردن کارت به این دسته را ندارید.")
        
        card = serializer.save(deck=deck)
        
        # ایجاد LightnerBoxCard برای LightnerBox‌های موجود
        lightner_boxes = LightnerBox.objects.filter(deck=deck)
        lightner_box_cards = [
            LightnerBoxCard(
                lightner_box=lightner_box,
                card=card,
                stage=1,
                next_review=timezone.now()
            ) for lightner_box in lightner_boxes
        ]
        LightnerBoxCard.objects.bulk_create(lightner_box_cards)
    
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

class LightnerBoxViewSet(viewsets.ModelViewSet):
    """
    A viewset for viewing and editing LightnerBox instances.
    """
    serializer_class = LightnerBoxSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return LightnerBox.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        lightner_box = serializer.save(user=self.request.user)
        # ایجاد LightnerBoxCard برای تمام کارت‌های موجود در دسته انتخاب شده
        cards = Card.objects.filter(deck=lightner_box.deck)
        lightner_box_cards = [
            LightnerBoxCard(
                lightner_box=lightner_box,
                card=card,
                stage=1,
                next_review=timezone.now()
            ) for card in cards
        ]
        LightnerBoxCard.objects.bulk_create(lightner_box_cards)

    def perform_update(self, serializer):
        serializer.save()

class ReviewViewSet(viewsets.ViewSet):
    """
    A viewset for reviewing cards in a LightnerBox.
    """
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['stage']

    def list(self, request, lightner_box_pk=None):
        """
        Retrieve cards that are due for review in the specified LightnerBox.
        """
        try:
            lightner_box = LightnerBox.objects.get(pk=lightner_box_pk, user=request.user)
        except LightnerBox.DoesNotExist:
            return Response({"detail": "LightnerBox not found."}, status=status.HTTP_404_NOT_FOUND)

        now = timezone.now()
        due_cards = LightnerBoxCard.objects.filter(
            lightner_box=lightner_box,
            next_review__lte=now
        )

        stage = request.query_params.get('stage')
        if stage:
            due_cards = due_cards.filter(stage=stage)

        serializer = LightnerBoxCardSerializer(due_cards, many=True)
        return Response(serializer.data)

    def create(self, request, lightner_box_pk=None):
        """
        Submit a review for a card (approve or disapprove).
        """
        serializer = ReviewCardSerializer(data=request.data)
        if serializer.is_valid():
            lightner_box_card_id = serializer.validated_data['lightner_box_card_id']
            action = serializer.validated_data['action']

            try:
                lightner_box_card = LightnerBoxCard.objects.get(
                    id=lightner_box_card_id,
                    lightner_box__pk=lightner_box_pk,
                    lightner_box__user=request.user
                )
            except LightnerBoxCard.DoesNotExist:
                return Response({"detail": "Card not found in this LightnerBox."}, status=status.HTTP_404_NOT_FOUND)

            if action == 'approve':
                lightner_box_card.approve()
            elif action == 'disapprove':
                lightner_box_card.disapprove()

            return Response({"detail": "Card updated successfully."}, status=status.HTTP_200_OK)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
