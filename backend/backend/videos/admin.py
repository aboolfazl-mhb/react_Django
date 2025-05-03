from django.contrib import admin
from .models import LinkStorage, Videos, DeckVideos, Pages, PageVideos, UserVideoView

@admin.register(Videos)
class VideosAdmin(admin.ModelAdmin):
    list_display = ('title', 'url_link', 'created_at', 'updated_at')
    search_fields = ('title', 'url_link')
    list_filter = ('created_at', 'updated_at')
    readonly_fields = ('created_at', 'updated_at')
    ordering = ('-created_at',)

@admin.register(LinkStorage)
class LinkStorageAdmin(admin.ModelAdmin):
    """
    Customizes the display of the LinkStorage model in the Django admin interface.
    """
    list_display = ('folder_name', 'url_link')
    search_fields = ('folder_name', 'url_link')
    list_per_page = 25

@admin.register(DeckVideos)
class DeckVideosAdmin(admin.ModelAdmin):
    list_display = ('get_video_title', 'get_deck_name', 'created_at')
    search_fields = ('video__title', 'deck__name')
    list_filter = ('created_at', 'updated_at')
    readonly_fields = ('created_at', 'updated_at')
    
    def get_video_title(self, obj):
        return obj.video.title
    get_video_title.short_description = 'Video'
    
    def get_deck_name(self, obj):
        return obj.deck.name
    get_deck_name.short_description = 'Deck'

@admin.register(Pages)
class PagesAdmin(admin.ModelAdmin):
    list_display = ('title', 'created_at', 'updated_at')
    search_fields = ('title', 'content')
    list_filter = ('created_at', 'updated_at')
    readonly_fields = ('created_at', 'updated_at')

@admin.register(PageVideos)
class PageVideosAdmin(admin.ModelAdmin):
    list_display = ('get_video_title', 'get_page_title', 'created_at')
    search_fields = ('video__title', 'page__title')
    list_filter = ('created_at', 'updated_at')
    readonly_fields = ('created_at', 'updated_at')
    
    def get_video_title(self, obj):
        return obj.video.title
    get_video_title.short_description = 'Video'
    
    def get_page_title(self, obj):
        return obj.page.title
    get_page_title.short_description = 'Page'


@admin.register(UserVideoView)
class UserVideoViewAdmin(admin.ModelAdmin):
    list_display = ('user', 'get_video_title', 'get_page_title', 'viewed', 'created_at')
    list_filter = ('viewed', 'created_at', 'updated_at')
    search_fields = ('user__username', 'video__title', 'page__title')
    readonly_fields = ('created_at', 'updated_at')
    
    def get_video_title(self, obj):
        return obj.video.title
    get_video_title.short_description = 'Video'
    
    def get_page_title(self, obj):
        return obj.page.title if obj.page else "No page"
    get_page_title.short_description = 'Page'