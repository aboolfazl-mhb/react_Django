from backend.videos.models import PageVideos, Pages, Videos

def update_link_videos(url_data, page_slug):
    video_url = url_data.get('video_url')
    video_title = url_data.get('video_title')
    page = Pages.objects.get(slug=page_slug)
    
    PageVideos.objects.filter(page=page).delete()
    
    Videos.objects.filter(slug=page_slug).delete()
    Videos.objects.filter(url_link=video_url).delete()
    
    video = Videos.objects.create(
        url_link=video_url,
        title=video_title,
        slug=page_slug
    )
    
    page_video = PageVideos.objects.create(
        video=video,
        page=page
    )
    
    return page_video
    
