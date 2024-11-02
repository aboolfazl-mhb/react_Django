# views.py
from django.db.models import Q
from rest_framework import viewsets

from backend.api.mixins import ApiAuthMixin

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
    
