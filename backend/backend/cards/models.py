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
    front_grammar = models.CharField()
    front_photo = models.ImageField(upload_to='cards/photos/', null=True, blank=True)
    front_voice = models.FileField(upload_to='cards/voices/', null=True, blank=True)
    front_video = models.FileField(upload_to='cards/videos/', null=True, blank=True)
    back_grammar = models.CharField()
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
        ordering = ['stage']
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
                1: timedelta(days=0),
                2: timedelta(days=0),
                3: timedelta(days=2),
                4: timedelta(days=4),
                5: timedelta(days=8),
                6: timedelta(days=16),
                7: timedelta(days=32),
            }
            interval = default_intervals.get(self.stage, timedelta(days=120))
        return interval

    def get_next_stage(self):
        """
        Returns the first available stage that is greater than the current stage 
        based on the LightnerBox's stage_intervals settings.
        If no custom stage is found, it defaults to the sequence [1, 2, 3, 4, 5, 6, 7].
        If still no stage is found and the current stage is less than 8,
        it returns self.stage + 1.
        """
        # Retrieve available stages from the LightnerBox's custom stage_intervals settings
        available_stages = list(self.lightner_box.stage_intervals.all().values_list('stage', flat=True))
        available_stages = sorted(set(available_stages))
        # Use default stages if no custom settings are available
        if not available_stages:
            available_stages = [1, 2, 3, 4, 5, 6, 7]
        # Find the first stage greater than the current stage
        for stg in available_stages:
            if stg > self.stage:
                return stg
        # If no next stage is found and current stage is less than 8, default to self.stage + 1
        if self.stage < 8:
            return self.stage + 1
        return None

    def approve(self):
        """
        Approve the card review:
        - If the current stage is 8, delete the card.
        - Otherwise, promote the card to the next available stage, update review times, 
            and set the next review time based on the stage interval.
        """
        if self.stage == 8:
            self.delete()
        else:
            next_stage = self.get_next_stage()
            # If get_next_stage returns None, default to self.stage + 1
            if next_stage is None:
                next_stage = self.stage + 1
            self.stage = next_stage
            self.last_reviewed = timezone.now()
            # Get the interval for the new stage
            interval = self.get_stage_interval()
            self.next_review = timezone.now() + interval
            self.save()

    def disapprove(self):
        self.stage = 2
        self.last_reviewed = timezone.now()
        self.next_review = timezone.now()
        self.save()
