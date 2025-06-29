from django.urls import path, include

urlpatterns = [
    path('auth/', include(('backend.authentication.urls', 'auth'))),
    path('users/', include(('backend.users.urls', 'users'))),
    path('leitner/', include(('backend.cards.urls', 'leitner'))),
    path('videos/', include(('backend.videos.urls', 'videos'))),
    path('spell-check/', include(('backend.spell_check.urls', 'spell_check'))),
]
