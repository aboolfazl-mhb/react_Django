from django.contrib.auth import get_user_model
from django.db import models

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