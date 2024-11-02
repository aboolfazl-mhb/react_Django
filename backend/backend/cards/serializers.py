# serializers.py
from rest_framework import serializers
from .models import Deck, Card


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
