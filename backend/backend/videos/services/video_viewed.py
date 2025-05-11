from backend.videos.models import PageVideos, Pages, UserVideoView, Videos
from django.shortcuts import get_object_or_404
from django.db import transaction
import logging

logger = logging.getLogger(__name__)

def mark_video_as_viewed(user, video_id, page_slug=None):
    """
    Mark a video as viewed by a user, optionally in the context of a specific page.
    
    Args:
        user: The user who viewed the video
        video_id: ID of the viewed video
        page_slug: Optional slug of the page where the video was viewed
        
    Returns:
        UserVideoView: The created or updated view record
        
    Raises:
        Http404: If the video or page (if slug provided) doesn't exist
    """
    # Get the video or return 404
    video = get_object_or_404(Videos, id=video_id)
    
    # Get the page if slug is provided
    page = None
    if page_slug:
        page = get_object_or_404(Pages, slug=page_slug)
    
    # Use transaction to ensure database consistency
    with transaction.atomic():
        view, created = UserVideoView.objects.update_or_create(
            user=user,
            video=video,
            page=page,
            defaults={'viewed': True}
        )
        
        # Log the action for tracking
        if created:
            logger.info(f"User {user.id} viewed video {video_id} for the first time" + 
                       (f" on page {page_slug}" if page_slug else ""))
        else:
            logger.debug(f"User {user.id} re-viewed video {video_id}" + 
                        (f" on page {page_slug}" if page_slug else ""))
    
    return view

def is_viewed(user, video, page_slug=None):
    """
    Check if a video has been viewed by a user.
    
    Args:
        user: The user to check
        video: The video to check
        page: The page context (optional)
        
    Returns:
        bool: True if the video has been viewed, False otherwise
    """
    return UserVideoView.objects.filter(
        user=user,
        video=video,
        page__slug=page_slug,
        viewed=True
    ).exists()

def get_unviewed_videos(user, page_slug=None) -> Videos:
    """
    Get the first unviewed video for the user,
    or return an empty queryset if all videos have been viewed.
    
    Args:
        user: The user to check for
        page_slug: Optional page slug to filter by
        
    Returns:
        QuerySet: Contains only the first
            unviewed video or empty if all videos have been viewed
    """
    viewed_video_ids = UserVideoView.objects.filter(
        user=user, 
        viewed=True,
        page__slug=page_slug if page_slug else None
    ).values_list('video_id', flat=True)
    
    # Base queryset for unviewed videos
    if page_slug:
        # Get videos associated with this page that haven't been viewed
        page_videos = PageVideos.objects.filter(page__slug=page_slug)
        unviewed_videos = Videos.objects.filter(
            page_videos__in=page_videos
        ).exclude(
            id__in=viewed_video_ids
        )
    else:
        # Get all videos that haven't been viewed
        unviewed_videos = Videos.objects.exclude(id__in=viewed_video_ids)
    
    if not page_slug:
        return unviewed_videos

    # Return only the first unviewed video or an empty queryset
    first_video = unviewed_videos.first()
    if first_video:
        return Videos.objects.filter(id=first_video.id).first()
    else:
        return Videos.objects.none()