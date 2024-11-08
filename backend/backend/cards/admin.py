# admin.py
from django.contrib import admin
from .models import Deck, Card, LightnerBox, LightnerBoxCard

@admin.register(Deck)
class DeckAdmin(admin.ModelAdmin):
    list_display = ('id', 'name', 'user')
    search_fields = ('name', 'user')
    ordering = ('id',)


@admin.register(Card)
class CardAdmin(admin.ModelAdmin):
    list_display = ('id', 'front_grammar', 'back_grammar', 'deck')
    search_fields = ('front_grammar', 'back_grammar')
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