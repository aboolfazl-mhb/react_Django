# urls.py
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_nested import routers

# Import all necessary viewsets and APIs
from .apis import (
    DeckViewSet,
    CardViewSet,
    SyncLightnerBoxAPI,
    UploadFileApi,
    LightnerBoxViewSet,
    ReviewViewSet,
    VersionAPI
)

# Initialize the primary router
router = DefaultRouter()
router.register(r'decks', DeckViewSet, basename='deck')
router.register(r'cards', CardViewSet, basename='card')
router.register(r'lightner-boxes', LightnerBoxViewSet, basename='lightnerbox')

# Nested router for cards under decks
deck_router = routers.NestedDefaultRouter(router, r'decks', lookup='deck')
deck_router.register(r'cards', CardViewSet, basename='deck-cards')

# Nested router for reviews under lightner-boxes
lightner_router = routers.NestedDefaultRouter(router, r'lightner-boxes', lookup='lightner_box')
lightner_router.register(r'reviews', ReviewViewSet, basename='lightnerbox-reviews')

urlpatterns = [
    # Include the primary router URLs
    path('', include(router.urls)),
    
    # Include the nested router URLs for deck-cards
    path('', include(deck_router.urls)),
    
    # Include the nested router URLs for lightnerbox-reviews
    path('', include(lightner_router.urls)),
    
    # Additional standalone endpoints
    path('upload-excel/', UploadFileApi.as_view(), name='upload_excel'),
    path('lightner-boxes/<int:lightner_box_id>/sync/', SyncLightnerBoxAPI.as_view(), name='sync_lightner_box'),
    path('version/', VersionAPI.as_view(), name='version')

]   