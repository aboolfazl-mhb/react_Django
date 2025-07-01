from django.contrib import admin
from .models import Deck, Card, LightnerBox, LightnerBoxCard, StageInterval

@admin.register(Deck)
class DeckAdmin(admin.ModelAdmin):
    list_display = ('id', 'name', 'user')
    search_fields = ('name', 'user__username')  # Change 'user' to 'user__username' or another text field of BaseUser
    ordering = ('id',)

@admin.register(StageInterval)
class StageIntervalAdmin(admin.ModelAdmin):
    list_display = ('lightner_box', 'stage', 'interval')
    list_filter = ('lightner_box', 'stage')
    search_fields = ('lightner_box__name',)
    ordering = ('lightner_box', 'stage')

    class Meta:
        model = StageInterval


@admin.register(Card)
class CardAdmin(admin.ModelAdmin):
    list_display = ('id', 'front_grammar', 'back_grammar', 'deck')
    search_fields = ('front_grammar', 'back_grammar', 'deck__name')  # Added deck__name for searching by deck name
    list_filter = ('deck',)
    ordering = ('id',)
    fieldsets = (
        ('Front Content', {
            'fields': ('front_grammar', 'front_photo', 'front_voice', 'front_video')
        }),
        ('Back Content', {
            'fields': ('back_grammar', 'back_photo', 'back_voice', 'back_video')
        }),
        ('Deck Info', {
            'fields': ('deck',)
        }),
    )

admin.site.register(LightnerBox)
admin.site.register(LightnerBoxCard)
