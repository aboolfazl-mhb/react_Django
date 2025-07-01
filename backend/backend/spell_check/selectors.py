from backend.spell_check.models import SpellCheck, SpellDeck
from backend.cards.models import Deck, Card
from django.db.models import Q

def get_or_create_cards_spell(deck_id, user):
    """
    Gets existing SpellDeck or creates a new one for a given user and deck.
    If the SpellDeck already exists, it returns the existing one with its associated SpellChecks.
    If not, it creates a new SpellDeck and SpellChecks for all cards in the deck.
    
    :param deck_id: ID of the Deck
    :param user: User instance
    :return: tuple of (list of SpellCheck objects, bool indicating if SpellDeck was created)
    """
    # First, verify the user has access to the deck
    deck = Deck.objects.filter(
        id=deck_id
    ).filter(
        Q(user=user) | Q(group__in=user.groups.all())
    ).first()
    
    if not deck:
        raise ValueError("Deck not found or user does not have access to it.")
    
    # Try to get an existing SpellDeck for this user and deck
    spell_deck, created = SpellDeck.objects.get_or_create(
        deck=deck,
        user=user
    )
    
    # If we just created a new SpellDeck, create SpellChecks for all cards
    if created:
        # Get all cards related to the deck
        cards = Card.objects.filter(deck_id=deck_id)
        
        # Create a list of SpellCheck objects for bulk_create
        spell_checks = [
            SpellCheck(card=card, spell_deck=spell_deck)
            for card in cards
        ]
        
        # Use bulk_create to create all SpellChecks in a single operation
        if spell_checks:  # Ensure the list is not empty
            SpellCheck.objects.bulk_create(spell_checks)
    
    # Get all SpellCheck objects for this spell_deck, whether newly created or existing
    spell_checks = SpellCheck.objects.filter(spell_deck=spell_deck)
    
    return spell_checks, created

def spell_deck(user):
    """
    Returns the decks with names starting with "spells/" for a given user.
    
    :param user: User instance
    :return: QuerySet of Deck instances that start with "spells/"
    """
    return Deck.objects.filter(
        name__startswith="/spells/"
    ).filter(
        Q(user=user) | Q(group__in=user.groups.all())
    )
