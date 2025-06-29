from django.db import models
from django.conf import settings
from django.utils.translation import gettext_lazy as _
from backend.cards.models import Card, Deck

class SpellDeck(models.Model):
    deck = models.ForeignKey(
        Deck,
        on_delete=models.CASCADE,
        related_name="spell_checks",
        verbose_name=_("Deck")
    )
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="spell_checks",
        verbose_name=_("User")
    )

class SpellCheck(models.Model):
    """
    Model for storing spell check information for cards
    """
    # PENDING = 'pending'
    # CORRECT = 'correct'
    # INCORRECT = 'incorrect'
    
    # STATUS_CHOICES = [
    #     (PENDING, _('Pending')),
    #     (CORRECT, _('Correct')),
    #     (INCORRECT, _('Incorrect')),
    # ]
    spell_deck = models.ForeignKey(
        SpellDeck,
        on_delete=models.CASCADE,
        related_name="spell_checks",
        verbose_name=_("Spell Deck")
    )
    card = models.ForeignKey(
        Card,
        on_delete=models.CASCADE,
        related_name="spell_checks",
        verbose_name=_("Card")
    )
    # corrected_text = models.TextField(_("Corrected Text"), blank=True)
    approved = models.BooleanField(_("Approved"), default=False)

    # user_input = models.TextField(_("User Input"), blank=True)
    # status = models.CharField(
    #     _("Status"),
    #     max_length=10,
    #     choices=STATUS_CHOICES,
    #     default=PENDING
    # )
    # created_at = models.DateTimeField(_("Created At"), auto_now_add=True)
    # updated_at = models.DateTimeField(_("Updated At"), auto_now=True)
    # last_practiced_at = models.DateTimeField(_("Last Practiced At"), null=True, blank=True)
    # practice_count = models.PositiveIntegerField(_("Practice Count"), default=0)

    class Meta:
        verbose_name = _("Spell Check")
        verbose_name_plural = _("Spell Checks")

    def __str__(self):
        return f"Spell check for {self.card} by {self.user}"

    def approve(self):
        """Approve spell check"""
        self.approved = True
        self.save()