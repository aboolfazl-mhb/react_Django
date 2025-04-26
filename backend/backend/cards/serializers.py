from datetime import timedelta
from rest_framework import serializers
from .models import Deck, Card, LightnerBox, LightnerBoxCard, StageInterval


class DeckSerializer(serializers.ModelSerializer):
    group = serializers.SerializerMethodField()

    class Meta:
        model = Deck
        fields = '__all__'
        extra_kwargs = {
            'user': {'required': False}
        }

    def get_group(self, obj):
        return [group.name for group in obj.group.all()]

class CardSerializer(serializers.ModelSerializer):
    class Meta:
        model = Card
        fields = '__all__'

class LightnerBoxCardSerializer(serializers.ModelSerializer):
    card = CardSerializer(read_only=True)

    class Meta:
        model = LightnerBoxCard
        fields = ['id', 'card', 'stage', 'last_reviewed', 'next_review']

class ReviewCardSerializer(serializers.Serializer):
    lightner_box_card_id = serializers.IntegerField()
    action = serializers.ChoiceField(choices=['approve', 'disapprove', 'remove', 'stage'])
    stage = serializers.IntegerField(required=False)

class StageIntervalSerializer(serializers.ModelSerializer):
    counts = serializers.SerializerMethodField()

    def get_counts(self, obj):
        return LightnerBoxCard.objects.filter(lightner_box=obj.lightner_box, stage=obj.stage).count()

    class Meta:
        model = StageInterval
        fields = ['stage', 'interval', 'counts']

class LightnerBoxSerializer(serializers.ModelSerializer):
    stage_intervals = StageIntervalSerializer(many=True, required=False)
    deck_name = serializers.SerializerMethodField()
    video_url = serializers.SerializerMethodField()

    class Meta:
        model = LightnerBox
        fields = ['id', 'deck', 'deck_name', 'created_at', 'stage_intervals', 'video_url']
        read_only_fields = ['id', 'created_at', 'video_url']

    def get_video_url(self, obj):
        if hasattr(obj.deck, 'prefetched_deck_videos') and obj.deck.prefetched_deck_videos:
            return obj.deck.prefetched_deck_videos[0].video.url_link
        else:
            video = obj.deck.deck_videos.first()
            if video:
                return video.video.url_link
        return None

    def get_deck_name(self, obj):
        return obj.deck.name if obj.deck else None

    def create(self, validated_data):
        stage_intervals_data = validated_data.pop('stage_intervals', None)
        lightner_box = LightnerBox.objects.create(**validated_data)

        if stage_intervals_data:
            for stage_interval_data in stage_intervals_data:
                StageInterval.objects.create(lightner_box=lightner_box, **stage_interval_data)
        else:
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
        return lightner_box

    def update(self, instance, validated_data):
        stage_intervals_data = validated_data.pop('stage_intervals', None)
        instance = super().update(instance, validated_data)

        if stage_intervals_data:
            for stage_interval_data in stage_intervals_data:
                stage = stage_interval_data.get('stage')
                interval = stage_interval_data.get('interval')
                StageInterval.objects.update_or_create(
                    lightner_box=instance,
                    stage=stage,
                    defaults={'interval': interval}
                )
        return instance
