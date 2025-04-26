from backend.videos.models import PageVideos, Pages

def get_all_pages():
    """
    Get all pages.
    """
    return Pages.objects.all()

def get_page_by_slug(page_slug):
    """
    Get a page by id.
    """
    try:
        return Pages.objects.get(slug=page_slug)
    except Pages.DoesNotExist:
        return None
