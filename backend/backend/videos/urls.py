# urls.py
from django.urls import path

from backend.videos.apis.folder import FolderUrlAPIView
from backend.videos.apis.deck import UpdateDeckVideoAPIView
from backend.videos.apis.pages import (
    PagesAPIView,
    PagesUpdateAPIView,
)

from backend.videos.apis.videos import (
    VideosAPIView,
)
from backend.videos.apis.video_viewed import (
    UserVideoUnViewedAPIView,
    UserVideoViewedAPIView,
    LoginAuthVideoViewedAPIView,
    SignupAuthVideoViewedAPIView,
)

urlpatterns = [
    path('pages/', PagesAPIView.as_view(), name='pages'),
    path('pages/<str:page_slug>/', PagesAPIView.as_view(), name='pages-detail'),
    path('pages/update/<str:page_slug>/', PagesUpdateAPIView.as_view(), name='pages-update'),

    path('all-videos/', VideosAPIView.as_view(), name='videos'),
    
    path('video-unviewed/<str:page_slug>/', UserVideoUnViewedAPIView.as_view(), name='video-unviewed'),
    path('video-is-viewed/<str:page_slug>/', UserVideoViewedAPIView.as_view(), name='video-is-viewed'),
    path('video-auth/login/', LoginAuthVideoViewedAPIView.as_view(), name='video-auth-login'),
    path('video-auth/signup/', SignupAuthVideoViewedAPIView.as_view(), name='video-auth-signup'),

    path('deck-video-update/', UpdateDeckVideoAPIView.as_view(), name='deck-video-update'),

    path('folder/', FolderUrlAPIView.as_view(), name='folder'),
]