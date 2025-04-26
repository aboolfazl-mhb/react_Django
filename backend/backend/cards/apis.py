from datetime import timedelta
import os
from django.db.models import Prefetch
from django.conf import settings
from django.db.models import Q
from django.forms import ValidationError
from django.shortcuts import get_object_or_404
from django.utils import timezone
from django.utils.timezone import now
from django_filters.rest_framework import DjangoFilterBackend
from drf_spectacular.utils import extend_schema
from rest_framework import serializers, status, viewsets
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from backend.api.mixins import ApiAuthMixin
from backend.videos.models import DeckVideos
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

    def get_queryset(self):
        user = self.request.user
        user_groups = user.groups.all()
        return super().get_queryset().filter(
            Q(user=user) | Q(group__in=user_groups)
        ).distinct()

    def perform_create(self, serializer):
        deck = serializer.save(user=self.request.user)
        
        lightner_box = LightnerBox.objects.create(user=self.request.user, deck=deck)
        
        default_intervals = {
            1: timedelta(days=0),
            2: timedelta(days=0),
            3: timedelta(days=2),
            4: timedelta(days=4),
            5: timedelta(days=8),
            6: timedelta(days=16),
            7: timedelta(days=32),
        }
        stage_intervals = [
            StageInterval(
                lightner_box=lightner_box,
                stage=stage,
                interval=interval
            ) for stage, interval in default_intervals.items()
        ]
        StageInterval.objects.bulk_create(stage_intervals)
        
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
    
    def perform_update(self, serializer):
        """
        Update stage intervals and associated cards in the LightnerBox.
        Add stages if they do not exist, and update their intervals.
        Remove stages not in the input, and move their cards to stage 1.
        """
        deck = serializer.instance
        if deck.user != self.request.user:
            raise PermissionDenied("شما اجازه اضافه کردن کارت به این دسته را ندارید.")
        name = self.request.data.get('name', None)
        if name:
            deck.name = name
            deck.save()
        else:
            raise ValidationError({"name": "Deck name must be provided."})
        serializer.save()
        
class CardViewSet(ApiAuthMixin, viewsets.ModelViewSet):
    serializer_class = CardSerializer

    def get_queryset(self):
        deck_id = self.request.GET.get('deck_id')
        if deck_id:
            return Card.objects.filter(
                Q(deck__id=deck_id) & Q(deck__user=self.request.user)
            )
        return Card.objects.filter(deck__user=self.request.user)

    def retrieve(self, request, *args, **kwargs):
        card_id = kwargs.get('pk')
        try:
            card = Card.objects.get(id=card_id, deck__user=request.user)
        except Card.DoesNotExist:
            return Response({"detail": "Card not found or you do not have permission to view it."}, status=status.HTTP_404_NOT_FOUND)

        serializer = self.get_serializer(card)
        return Response(serializer.data)

    def perform_create(self, serializer):
        deck = serializer.validated_data.get('deck')
        if deck.user != self.request.user:
            raise PermissionDenied("شما اجازه اضافه کردن کارت به این دسته را ندارید.")
        
        card = serializer.save(deck=deck)
        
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
    
    def perform_destroy(self, instance):
        lightner_box_cards = LightnerBoxCard.objects.filter(card=instance)
        lightner_box_cards.delete()
        instance.delete()

class UploadFileApi(APIView):
    class InputSerializer(serializers.Serializer):
        excel_file = serializers.FileField()
        deck_name = serializers.CharField(max_length=255)
        group_ids = serializers.CharField(required=False)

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
            group_ids = serializer.validated_data.get('group_ids')
            if group_ids:
                group_ids = group_ids.split(",")
            user = self.request.user

            upload_xls(file_uploaded, deck_name, user, group_ids)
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
        q = LightnerBox.objects.filter(
            user=self.request.user
        ).prefetch_related(
            Prefetch(
                'deck__deck_videos',
                queryset=DeckVideos.objects.select_related('video'),
                to_attr='prefetched_deck_videos'
            )
        )
        return q

    from rest_framework.exceptions import ValidationError, PermissionDenied

    def perform_create(self, serializer):
        deck = serializer.validated_data.get('deck')
        
        if LightnerBox.objects.filter(deck=deck, user=self.request.user).exists():
            raise ValidationError("A LightnerBox for this deck already exists for the user.")

        lightner_box = serializer.save(user=self.request.user)
        
        user_groups = self.request.user.groups.all()
        deck_user = lightner_box.deck.user
        deck_groups = lightner_box.deck.group.all()
        group_match = False
        for deck_group in deck_groups:
            if deck_group in user_groups:
                group_match = True
                break

        if not deck_user or deck_user != self.request.user:
            if deck_groups and not group_match:
                raise PermissionDenied("User is not part of the group associated with this deck.")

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
        """
        Update stage intervals and associated cards in the LightnerBox.
        Add stages if they do not exist, and update their intervals.
        Remove stages not in the input, and move their cards to stage 1.
        """
        lightner_box = serializer.instance
        stage_intervals = self.request.data.get('stage_intervals', None)
        
        if not stage_intervals:
            raise ValidationError({"stage_intervals": "At least one stage must be provided."})

        # Ensure stage 1 is included in the input
        stages_in_input = [interval_data.get('stage') for interval_data in stage_intervals]
        if 1 not in stages_in_input:
            raise ValidationError({"stage_intervals": "Stage 1 must be included in the input."})

        # Parse and process stage intervals
        for interval_data in stage_intervals:
            stage = interval_data.get('stage')
            interval = interval_data.get('interval')

            # Validate input
            if stage is None or interval is None:
                raise ValidationError({"stage_intervals": "Each stage must have both 'stage' and 'interval' fields."})

            # Convert interval string to timedelta
            try:
                days, time_part = interval.split()
                hours, minutes, seconds = map(int, time_part.split(":"))
                interval_timedelta = timedelta(days=int(days), hours=hours, minutes=minutes, seconds=seconds)
            except ValueError:
                raise ValidationError({"interval": f"Invalid interval format: {interval}. Use 'days HH:MM:SS' format."})

            # Update or create the stage interval and process cards
            try:
                # Try to get the existing StageInterval
                stage_interval = lightner_box.stage_intervals.get(stage=stage)
                previous_interval = stage_interval.interval

                # Calculate the difference in intervals
                add_interval = interval_timedelta - previous_interval

                # Update the stage interval
                stage_interval.interval = interval_timedelta
                stage_interval.save()
            except StageInterval.DoesNotExist:
                # If the StageInterval doesn't exist, create it
                stage_interval = StageInterval.objects.create(
                    lightner_box=lightner_box,
                    stage=stage,
                    interval=interval_timedelta
                )
                # Since it didn't exist before, the previous interval is zero
                previous_interval = timedelta(seconds=0)
                add_interval = interval_timedelta - previous_interval

            # Update cards in this stage
            cards_to_update = LightnerBoxCard.objects.filter(
                lightner_box=lightner_box,
                stage=stage
            )
            for card in cards_to_update:
                if interval_timedelta.total_seconds() == 0:
                    # If interval is zero, set next_review to now
                    card.next_review = now()
                else:
                    # Otherwise, adjust the next_review by the difference
                    card.next_review = card.next_review + add_interval
                card.save()

        # Handle stages not in the input
        existing_stages = StageInterval.objects.filter(lightner_box=lightner_box).exclude(stage__in=stages_in_input)
        for stage_interval in existing_stages:
            # Move cards from this stage to stage 1
            cards_to_update = LightnerBoxCard.objects.filter(
                lightner_box=lightner_box,
                stage=stage_interval.stage
            )
            for card in cards_to_update:
                card.stage = 1
                card.next_review = now()
                card.save()

            # Delete the stage interval
            stage_interval.delete()

        # Save other serializer data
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
            
            lightner_box = LightnerBox.objects.get(
                pk=lightner_box_pk,
                user=request.user,
            )
        except LightnerBox.DoesNotExist:
            return Response({"detail": "LightnerBox not found."}, status=status.HTTP_404_NOT_FOUND)

        now = timezone.now()
        due_cards = LightnerBoxCard.objects.filter(
            lightner_box=lightner_box,
            next_review__lte=now,
        )

        stage = request.query_params.get('stage')
        if stage:
            due_cards = due_cards.filter(stage=stage)

        serializer = LightnerBoxCardSerializer(due_cards, many=True, context={'request': request})
        return Response(serializer.data)
        

    def create(self, request, lightner_box_pk=None):
        """
        Submit a review for a card (approve, disapprove, remove, or change stage).
        """
        serializer = ReviewCardSerializer(data=request.data)
        if serializer.is_valid():
            lightner_box_card_id = serializer.validated_data['lightner_box_card_id']
            action = serializer.validated_data['action']
            stage = serializer.validated_data.get('stage')  # Optional for some actions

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
            elif action == 'remove':
                lightner_box_card.delete()
                return Response({"detail": "Card removed successfully."}, status=status.HTTP_200_OK, )
            elif action == 'stage':
                if stage is None:
                    return Response({"detail": "Stage must be provided for this action."}, status=status.HTTP_400_BAD_REQUEST)

                if lightner_box_card.stage < stage:
                    try:
                        stage_interval_obj = StageInterval.objects.get(
                            lightner_box=lightner_box_card.lightner_box,
                            stage=stage
                        )
                        total_interval = stage_interval_obj.interval.total_seconds()
                    except StageInterval.DoesNotExist:
                        total_interval = 0

                lightner_box_card.next_review = timezone.now() + timedelta(seconds=total_interval)

                lightner_box_card.stage = stage
                lightner_box_card.last_reviewed = timezone.now()
                lightner_box_card.save()
                return Response({"detail": "Card stage updated successfully."}, status=status.HTTP_200_OK)

            return Response({"detail": "Card updated successfully."}, status=status.HTTP_200_OK)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class SyncLightnerBoxAPI(APIView):
    """
    API to reset and re-add all cards from the associated deck to a LightnerBox and LightnerBoxCard, and reset stages to default using StageInterval.
    """
    def post(self, request, lightner_box_id):
        lightner_box = get_object_or_404(LightnerBox, id=lightner_box_id, user=request.user)

        # Delete all existing LightnerBoxCards for the LightnerBox
        LightnerBoxCard.objects.filter(lightner_box=lightner_box).delete()

        # Reset StageIntervals to default values
        default_intervals = {
            1: timedelta(days=0),
            2: timedelta(days=0),
            3: timedelta(days=2),
            4: timedelta(days=4),
            5: timedelta(days=8),
            6: timedelta(days=16),
            7: timedelta(days=32),
        }

        StageInterval.objects.filter(lightner_box=lightner_box).delete()
        stage_intervals = [
            StageInterval(
                lightner_box=lightner_box,
                stage=stage,
                interval=interval
            ) for stage, interval in default_intervals.items()
        ]
        StageInterval.objects.bulk_create(stage_intervals)

        # Fetch all cards from the associated deck
        cards = Card.objects.filter(deck=lightner_box.deck)

        # Create new LightnerBoxCards with default stages
        lightner_box_cards = []

        for card in cards:
            lightner_box_cards.append(
                LightnerBoxCard(
                    lightner_box=lightner_box,
                    card=card,
                    stage=1,
                    next_review=timezone.now() + default_intervals[1]
                )
            )

        LightnerBoxCard.objects.bulk_create(lightner_box_cards)

        return Response({
            "detail": f"Successfully reset and added {len(lightner_box_cards)} cards to the LightnerBox with default stages and intervals."
        }, status=status.HTTP_200_OK)
    
class VersionAPI(APIView):
    def get(self, request):
        path_file = os.path.join(settings.BASE_DIR, 'version.txt')
        with open(path_file, 'r') as f:
            version = f.read().strip()
        return Response({"version": version}, status=status.HTTP_200_OK)

    def post(self, request):
        path_file = os.path.join(settings.BASE_DIR, 'version.txt')
        version = request.data.get('version')
        with open(path_file, 'w') as f:
            f.write(version)
        return Response({"detail": "Version updated successfully."}, status=status.HTTP_200_OK)