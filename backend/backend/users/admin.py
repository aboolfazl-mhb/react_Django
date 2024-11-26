from django.contrib import admin
from .models import BaseUser


class BaseUserAdmin(admin.ModelAdmin):
    list_display = ('email', 'name', 'last_name', 'is_active', 'is_admin')
    search_fields = ('email', 'name', 'last_name')
    list_filter = ('is_active', 'is_admin')
    ordering = ('email',)

    fieldsets = (
        (None, {
            'fields': ('email', 'name', 'last_name', 'password')
        }),
        ('Permissions', {
            'fields': ('is_active', 'is_admin', 'is_superuser', 'groups', 'user_permissions')
        }),
    )

    add_fieldsets = (
        (None, {
            'classes': ('wide',),
            'fields': ('email', 'name', 'last_name', 'password1', 'password2', 'is_active', 'is_admin')}
        ),
    )

    def get_queryset(self, request):
        qs = super().get_queryset(request)
        return qs

admin.site.register(BaseUser, BaseUserAdmin)
