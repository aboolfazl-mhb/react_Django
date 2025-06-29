from django.urls import path

from backend.spell_check.apis import (
    SpellDeckListAPIView,
    SpellCardListAPIView,
    SpellCardApproveAPIView
)


urlpatterns = [
    # URL for listing all spell decks
    path('decks/', SpellDeckListAPIView.as_view(), name='spell-deck-list'),
    
    # URL for listing spell cards in a specific deck
    path('cards/', SpellCardListAPIView.as_view(), name='spell-card-list'),
    
    # URL for approving a specific spell card
    path('cards/approve/', SpellCardApproveAPIView.as_view(), name='spell-card-approve'),
]