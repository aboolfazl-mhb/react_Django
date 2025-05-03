from backend.videos.models import LinkStorage

def update_or_create_folder_video(url_link, folder_name):
    """
    Update or create a folder with the given URL link and folder name.
    
    Args:
        url_link (str): The URL link to be associated with the folder.
        folder_name (str): The name of the folder.
    
    Returns:
        LinkStorage: The updated or created LinkStorage instance.
    """
    # Check if a LinkStorage instance with the same URL link already exists
    link_storage, _ = LinkStorage.objects.update_or_create(
        folder_name=folder_name,
        defaults={'url_link': url_link}
    )
    
    return link_storage