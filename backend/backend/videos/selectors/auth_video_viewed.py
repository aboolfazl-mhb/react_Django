from backend.videos.models import PageVideos, Videos


def get_login_video():
    """
    Get all videos that have been viewed by the user in the auth page.
    
    Returns:
        QuerySet: All videos that have been viewed by the user
    """
    page = PageVideos.objects.filter(page__slug="login").first()
    video = Videos.objects.filter(page_videos=page).first()
    if not page or not video:
        return None
    return video
    

def get_signup_video():
    """
    Get all videos that have been viewed by the user in the signup page.
    
    Returns:
        QuerySet: All videos that have been viewed by the user
    """
    page = PageVideos.objects.filter(page__slug="signup").first()
    video = Videos.objects.filter(page_videos=page).first()
    if not page or not video:
        return None
    return video 