from backend.videos.models import PageVideos, Pages

def get_all_pages():
    """
    Get all pages.
    """
    return Pages.objects.all()

def create_or_get_page_by_slug(page_slug):
    """
    Get a page by slug or create it if it doesn't exist.
    """
    page, created = Pages.objects.get_or_create(slug=page_slug, defaults={
        'title': '',
        'content': ''
    })
    return page
    