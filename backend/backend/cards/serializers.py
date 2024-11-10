# serializers.py
from rest_framework import serializers
from .models import Deck, Card, LightnerBox, LightnerBoxCard


class DeckSerializer(serializers.ModelSerializer):

    class Meta:
        model = Deck
        fields = '__all__'
        extra_kwargs = {
            'user': {'required': False}
        }

class CardSerializer(serializers.ModelSerializer):
    class Meta:
        model = Card
        fields = '__all__'
        extra_kwargs = {
            'deck': {'required': False}
        }

class LightnerBoxSerializer(serializers.ModelSerializer):
    deck = DeckSerializer(read_only=True)
    deck_id = serializers.PrimaryKeyRelatedField(queryset=Deck.objects.all(), source='deck', write_only=True)

    class Meta:
        model = LightnerBox
        fields = ['id', 'user', 'deck', 'deck_id', 'created_at']
        read_only_fields = ['id', 'user', 'deck', 'created_at']

class LightnerBoxCardSerializer(serializers.ModelSerializer):
    card = CardSerializer(read_only=True)

    class Meta:
        model = LightnerBoxCard
        fields = ['id', 'card', 'stage', 'last_reviewed', 'next_review']

class ReviewCardSerializer(serializers.Serializer):
    lightner_box_card_id = serializers.IntegerField()
    action = serializers.ChoiceField(choices=['approve', 'disapprove'])