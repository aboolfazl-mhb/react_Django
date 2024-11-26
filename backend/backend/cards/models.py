from datetime import timedelta

from django.contrib.auth import get_user_model
from django.db import models
from django.db.models.signals import post_save
from django.dispatch import receiver
from django.utils import timezone
from django.utils.timezone import now

from backend.users.models import Group, BaseUser

User = get_user_model()


class Deck(models.Model):
    name = models.CharField(max_length=255)
    is_all = models.BooleanField(default=True)
    user = models.ForeignKey(BaseUser, on_delete=models.CASCADE, related_name='decks')
    group = models.ManyToManyField(Group, related_name='decks', blank=True)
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
        return f"{self.front_grammar} Card in {self.deck.name}"
    
class LightnerBox(models.Model):
    STAGE_CHOICES = [(i, f"Stage {i}") for i in range(1, 9)]

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='lightner_boxes')
    deck = models.ForeignKey(Deck, on_delete=models.CASCADE, related_name='lightner_boxes')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.user.last_name}'s Lightner Box for {self.deck.name}"

class StageInterval(models.Model):
    lightner_box = models.ForeignKey(LightnerBox, on_delete=models.CASCADE, related_name='stage_intervals')
    stage = models.IntegerField(choices=LightnerBox.STAGE_CHOICES)
    interval = models.DurationField()
    
    class Meta:
        unique_together = ('lightner_box', 'stage')

    def __str__(self):
        return f"Stage {self.stage} Interval: {self.interval}"

class LightnerBoxCard(models.Model):
    lightner_box = models.ForeignKey(LightnerBox, on_delete=models.CASCADE, related_name='lightner_box_cards')
    card = models.ForeignKey(Card, on_delete=models.CASCADE, related_name='lightner_box_cards')
    stage = models.IntegerField(choices=LightnerBox.STAGE_CHOICES, default=1)
    last_reviewed = models.DateTimeField(null=True, blank=True)
    next_review = models.DateTimeField(null=True, blank=True)

    class Meta:
        unique_together = ('lightner_box', 'card')

    def __str__(self):
        return f"{self.card.front_grammar} - {self.get_stage_display()}"

    def get_stage_interval(self):
        try:
            interval = self.lightner_box.stage_intervals.get(stage=self.stage).interval
        except StageInterval.DoesNotExist:
            default_intervals = {
                1: timedelta(days=1),
                2: timedelta(days=2),
                3: timedelta(days=4),
                4: timedelta(days=8),
                5: timedelta(days=16),
                6: timedelta(days=32),
                7: timedelta(days=64),
            }
            interval = default_intervals.get(self.stage, timedelta(days=120))
        return interval

    def approve(self):
        if self.stage < 8:
            self.stage += 1
            self.last_reviewed = timezone.now()
            interval = self.get_stage_interval()
            self.next_review = timezone.now() + interval
            self.save()
        elif self.stage == 8:
            self.delete()

    def disapprove(self):
        self.stage = 1
        self.last_reviewed = timezone.now()
        self.next_review = timezone.now()
        self.save()
