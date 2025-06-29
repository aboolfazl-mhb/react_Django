from rest_framework import serializers, status
from rest_framework.response import Response
from rest_framework.views import APIView

from backend.api.mixins import AdminApiMixin, ApiAuthMixin
from backend.cards.models import Deck, Card
from backend.spell_check.models import SpellCheck, SpellDeck
from backend.spell_check.selectors import get_or_create_cards_spell, spell_deck
from django.db.models import Q


class SpellDeckListAPIView(ApiAuthMixin, APIView):
    """
    API to list all spell decks for the authenticated user.
    """
    
    class SpellDeckOutputSerializer(serializers.ModelSerializer):
        """
        Serializer for the SpellDeck model.
        """
        name = serializers.CharField()
        total_cards = serializers.SerializerMethodField()
        approved_cards = serializers.SerializerMethodField()
        
        class Meta:
            model = Deck
            fields = ('id', 'name', 'total_cards', 'approved_cards')
        
        def get_total_cards(self, obj):
            return SpellCheck.objects.filter(spell_deck__deck=obj).count()
        
        def get_approved_cards(self, obj):
            return SpellCheck.objects.filter(spell_deck__deck=obj, approved=True).count()
    
    def get(self, request):
        """
        List all spell decks for the authenticated user.
        """
        user = request.user
        decks = spell_deck(user=user)
        
        serializer = self.SpellDeckOutputSerializer(decks, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


class SpellCardListAPIView(ApiAuthMixin, APIView):
    """
    API to list and update spell cards for a specific deck.
    """
    
    class SpellCardOutputSerializer(serializers.ModelSerializer):
        """
        Serializer for the SpellCheck model.
        """
        front_grammar = serializers.CharField(source='card.front_grammar')
        front_photo = serializers.CharField(source='card.front_photo')
        front_voice = serializers.CharField(source='card.front_voice')
        front_video = serializers.CharField(source='card.front_video')
        back_grammar = serializers.CharField(source='card.back_grammar')
        back_photo = serializers.CharField(source='card.back_photo')
        back_voice = serializers.CharField(source='card.back_voice')
        back_video = serializers.CharField(source='card.back_video')
        
        class Meta:
            model = SpellCheck
            fields = (
                'id', 'front_grammar', 'front_photo', 'front_voice', 'front_video',
                'back_grammar', 'back_photo', 'back_voice', 'back_video',
                'approved',
            )
    
    def get(self, request):
        """
        List all spell cards for a specific deck.
        """
        user = request.user
        deck_id = request.query_params.get('deck_id')
        if not deck_id:
            return Response({"error": "deck_id is required."}, status=status.HTTP_400_BAD_REQUEST)
        deck = Deck.objects.filter(
            id=deck_id
        ).filter(Q(user=user) | Q(group__in=user.groups.all())).first()
        
        if not deck:
            raise Response({"error": "Deck not found or user does not have access to it."}, status=status.HTTP_404_NOT_FOUND)
        
        try:
            spell_cards, _ = get_or_create_cards_spell(deck_id=int(deck_id), user=user)
            serializer = self.SpellCardOutputSerializer(spell_cards, many=True)
            return Response(serializer.data, status=status.HTTP_200_OK)
        except ValueError as e:
            return Response({"error": str(e)}, status=status.HTTP_404_NOT_FOUND)
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    

class SpellCardApproveAPIView(ApiAuthMixin, APIView):
    """
    API to approve a spell card.
    """
    
    class SpellCardApproveInputSerializer(serializers.Serializer):
        """
        Serializer for the request data.
        """
        spell_card_id = serializers.IntegerField(required=True)
    
    def post(self, request):
        """
        Approve a spell card.
        """
        serializer = self.SpellCardApproveInputSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        spell_card_id = serializer.validated_data.get("spell_card_id")
        
        try:
            spell_card = SpellCheck.objects.get(id=spell_card_id)
            spell_card.approve()
            return Response({"message": "Spell card approved successfully."}, status=status.HTTP_200_OK)
        except SpellCheck.DoesNotExist:
            return Response({"error": "Spell card not found."}, status=status.HTTP_404_NOT_FOUND)
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)