from django.conf import settings
from django.db import models
from backend.cards.models import Deck
from backend.common.models import BaseModel


class Videos(BaseModel):
    url_link = models.URLField(max_length=200, unique=True)
    title = models.CharField(max_length=200)
    slug = models.SlugField(max_length=200, unique=True, blank=True, null=True)

    def __str__(self):
        return self.slug if self.slug else self.title

    class Meta:
        verbose_name = "Video"
        verbose_name_plural = "Videos"
        ordering = ['-created_at']

class LinkStorage(models.Model):
    """
    A model to store a folder name and its associated URL link.
    """
    folder_name = models.CharField(
        max_length=255, verbose_name="Folder Name"
    )
    url_link = models.URLField(
        max_length=2048,
        verbose_name="URL Link"
    )

    def __str__(self):
        """
        Provides a human-readable string representation of the model instance.
        """
        return self.folder_name

    class Meta:
        verbose_name = "Link Storage"        # Singular name for the admin panel
        verbose_name_plural = "Link Storages" # Plural name for the admin panel

class DeckVideos(BaseModel):
    video = models.ForeignKey(Videos, on_delete=models.CASCADE, related_name='deck_videos')
    deck = models.ForeignKey(Deck, on_delete=models.CASCADE, related_name='deck_videos')

    def __str__(self):
        return f"{self.video.title} - {self.deck.name}"

class Pages(BaseModel):
    title = models.CharField(max_length=200, null=True, blank=True)
    slug = models.SlugField(max_length=200, unique=True)
    content = models.TextField(blank=True, null=True)

    def __str__(self):
        return self.slug

    class Meta:
        verbose_name = "Page"
        verbose_name_plural = "Pages"
        ordering = ['-created_at']

class PageVideos(BaseModel):
    video = models.ForeignKey(Videos, on_delete=models.CASCADE, related_name='page_videos')
    page = models.ForeignKey('Pages', on_delete=models.CASCADE, related_name='page_videos')

    def __str__(self):
        return f"{self.video.title} - {self.page.slug}"
    


class UserVideoView(BaseModel):
    """
    Model to track which videos have been viewed by users.
    This helps in not showing the same video to a user multiple times.
    """
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, 
        on_delete=models.CASCADE,
        related_name='video_views'
    )
    video = models.ForeignKey(
        Videos, 
        on_delete=models.CASCADE,
        related_name='user_views'
    )
    page = models.ForeignKey(
        Pages,
        on_delete=models.CASCADE,
        related_name='user_video_views',
        null=True,
        blank=True
    )
    viewed = models.BooleanField(default=True)
    
    class Meta:
        verbose_name = "User Video View"
        verbose_name_plural = "User Video Views"
        # Make sure each combination of user, video, and page is unique
        unique_together = ('user', 'video', 'page')
        ordering = ['-created_at']
    
    def __str__(self):
        page_title = self.page.title if self.page else "No page"
        return f"{self.user.email} - {self.video.title} - {page_title}"
