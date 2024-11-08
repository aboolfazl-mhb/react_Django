from django.contrib.auth import get_user_model
from django.db import models
from django.contrib.auth.models import User
from django.utils import timezone
from datetime import timedelta
from django.db.models.signals import post_save
from django.dispatch import receiver

User = get_user_model()

class Deck(models.Model):
    name = models.CharField(max_length=255)
    is_all = models.BooleanField(default=True)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='decks')

    def __str__(self):
        return self.name


class Card(models.Model):
    front_grammar = models.CharField(max_length=255)
    front_photo = models.ImageField(upload_to='cards/photos/', null=True, blank=True)
    front_voice = models.FileField(upload_to='cards/voices/', null=True, blank=True)
    front_video = models.FileField(upload_to='cards/videos/', null=True, blank=True)
    back_grammar = models.CharField(max_length=255)
    back_photo = models.ImageField(upload_to='cards/photos/', null=True, blank=True)
    back_voice = models.FileField(upload_to='cards/voices/', null=True, blank=True)
    back_video = models.FileField(upload_to='cards/videos/', null=True, blank=True)
    deck = models.ForeignKey(Deck, on_delete=models.CASCADE, related_name="cards")

    def __str__(self):
        return f"Card in {self.deck.name}"
    
class LightnerBox(models.Model):
    STAGE_CHOICES = [(i, f"Stage {i}") for i in range(1, 9)]

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='lightner_boxes')
    deck = models.ForeignKey(Deck, on_delete=models.CASCADE, related_name='lightner_boxes')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.user.last_name}'s Lightner Box for {self.deck.name}"

class LightnerBoxCard(models.Model):
    STAGE_INTERVALS = {
        1: timedelta(days=1),
        2: timedelta(days=2),
        3: timedelta(days=4),
        4: timedelta(days=7),
        5: timedelta(days=14),
        6: timedelta(days=30),
        7: timedelta(days=60),
        8: timedelta(days=120),
    }

    lightner_box = models.ForeignKey(LightnerBox, on_delete=models.CASCADE, related_name='lightner_box_cards')
    card = models.ForeignKey(Card, on_delete=models.CASCADE, related_name='lightner_box_cards')
    stage = models.IntegerField(choices=LightnerBox.STAGE_CHOICES, default=1)
    last_reviewed = models.DateTimeField(null=True, blank=True)
    next_review = models.DateTimeField(null=True, blank=True)

    class Meta:
        unique_together = ('lightner_box', 'card')

    def __str__(self):
        return f"{self.card.front_grammar} - {self.get_stage_display()}"

    def approve(self):
        """Move the card to the next stage if not already at the maximum stage."""
        if self.stage < 8:
            self.stage += 1
        self.last_reviewed = timezone.now()
        self.next_review = timezone.now() + self.STAGE_INTERVALS.get(self.stage, timedelta(days=120))
        self.save()

    def disapprove(self):
        """Reset the card to stage 1."""
        self.stage = 1
        self.last_reviewed = timezone.now()
        self.next_review = timezone.now() + self.STAGE_INTERVALS.get(self.stage, timedelta(days=1))
        self.save()

@receiver(post_save, sender=LightnerBox)
def create_lightner_box_cards(sender, instance, created, **kwargs):
    if created:
        cards = Card.objects.filter(deck=instance.deck)
        lightner_box_cards = [
            LightnerBoxCard(
                lightner_box=instance,
                card=card,
                stage=1,
                next_review=timezone.now()
            ) for card in cards
        ]
        LightnerBoxCard.objects.bulk_create(lightner_box_cards)