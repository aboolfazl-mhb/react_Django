from django.contrib import admin
from .models import BaseUser


# admin.py

from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import BaseUser

class BaseUserAdmin(admin.ModelAdmin):
    list_display = ('email', 'name', 'last_name', 'is_active', 'is_admin', 'get_groups')
    
    list_filter = ('is_active', 'is_admin', 'groups')
    
    search_fields = ('email', 'name', 'last_name')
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
            'fields': ('email', 'name', 'last_name', 'password1', 'password2', 'is_active', 'is_admin', 'groups')}
        ),
    )
    
    def get_groups(self, obj):
        return ", ".join([group.name for group in obj.groups.all()])
    get_groups.short_description = 'Groups'
    
    def get_queryset(self, request):
        qs = super().get_queryset(request)
        return qs.prefetch_related('groups')

admin.site.register(BaseUser, BaseUserAdmin)
