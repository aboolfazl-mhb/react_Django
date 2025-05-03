from backend.videos.models import LinkStorage

def get_url_link_by_folder_name(folder_name):
    """
    Retrieve the URL link associated with a given folder name.
    
    Args:
        folder_name (str): The name of the folder.
    
    Returns:
        str: The URL link associated with the folder name, or None if not found.
    """
    try :
        folder = LinkStorage.objects.get(folder_name=folder_name)
        return folder.url_link
    except LinkStorage.DoesNotExist:
        return None

def get_all_folders():
    """
    Retrieve all folders.
    
    Returns:
        QuerySet: A queryset of all LinkStorage instances.
    """
    return LinkStorage.objects.all()