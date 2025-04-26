from backend.cards.models import Deck
from backend.videos.models import DeckVideos, Videos

def add_deck_video(deck_id, video_url):
    """
    Add a video to a deck.
    
    Args:
        deck: The Deck object to which the video will be added.
        video: The Videos object representing the video to be added.
        
    Returns:
        DeckVideos object if successfully added, None otherwise.
    """
    video, _ = Videos.objects.get_or_create(url_link=video_url)
    deck_videos = DeckVideos.objects.filter(deck_id=deck_id)
    if deck_videos.exists():
        # If the deck already has videos, update the existing entry
        deck_video = deck_videos.first()
        deck_video.video = video
        deck_video.save()
    return deck_video