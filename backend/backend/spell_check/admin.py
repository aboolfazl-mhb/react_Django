from django.contrib import admin
from backend.spell_check.models import SpellCheck, SpellDeck


class SpellCheckInline(admin.TabularInline):
    """
    Inline admin for SpellCheck objects.
    """
    model = SpellCheck
    extra = 0
    fields = ('card', 'approved')
    can_delete = False
    show_change_link = True


@admin.register(SpellDeck)
class SpellDeckAdmin(admin.ModelAdmin):
    """
    Admin for SpellDeck model.
    """
    list_display = ('id', 'deck', 'user', 'get_approved_count', 'get_total_count')
    list_filter = ('user',)
    search_fields = ('deck__name', 'user__username', 'user__email')
    inlines = [SpellCheckInline]
    
    def get_approved_count(self, obj):
        return obj.spell_checks.filter(approved=True).count()
    get_approved_count.short_description = 'Approved Cards'
    
    def get_total_count(self, obj):
        return obj.spell_checks.count()
    get_total_count.short_description = 'Total Cards'


@admin.register(SpellCheck)
class SpellCheckAdmin(admin.ModelAdmin):
    """
    Admin for SpellCheck model.
    """
    list_display = ('id', 'card', 'spell_deck', 'get_user', 'approved')
    list_filter = ('approved', 'spell_deck__user')
    search_fields = ('card__front_grammar', 'card__back_grammar', 'spell_deck__user__username')
    actions = ['approve_selected', 'unapprove_selected']
    
    def get_user(self, obj):
        return obj.spell_deck.user
    get_user.short_description = 'User'
    get_user.admin_order_field = 'spell_deck__user'
    
    def approve_selected(self, request, queryset):
        updated = queryset.update(approved=True)
        self.message_user(request, f"{updated} spell checks have been approved.")
    approve_selected.short_description = "Mark selected spell checks as approved"
    
    def unapprove_selected(self, request, queryset):
        updated = queryset.update(approved=False)
        self.message_user(request, f"{updated} spell checks have been unapproved.")
    unapprove_selected.short_description = "Mark selected spell checks as unapproved"