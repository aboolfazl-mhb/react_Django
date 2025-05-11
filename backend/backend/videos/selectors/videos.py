from backend.videos.models import Videos


def get_all_videos():
    """
    Get all videos that have been viewed by the user.
    
    Returns:
        QuerySet: All videos that have been viewed by the user
    """
    return Videos.objects.all()