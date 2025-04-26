from backend.videos.models import PageVideos, Pages, Videos

def update_link_videos(url_data, page_slug):
    video_url = url_data.get('video_url')
    video_title = url_data.get('video_title')
    page = Pages.objects.get(slug=page_slug)
    video, _ = Videos.objects.get_or_create(
        url_link=video_url,
        defaults={
            'title': video_title,
        }
    )
    page_video, _ = PageVideos.objects.update_or_create(
        video=video,
        page=page,
    )
    return page_video

    
