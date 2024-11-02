# urls.py
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .apis import DeckViewSet, CardViewSet, UploadFileApi

router = DefaultRouter()
router.register(r'decks', DeckViewSet)
router.register(r'decks/(?P<deck_id>[^/.]+)/cards',
                CardViewSet,
                basename='deck-cards')
urlpatterns = [
    path('', include(router.urls)),
    path('upload-excel/', UploadFileApi.as_view(), name='upload_excel'),
]
