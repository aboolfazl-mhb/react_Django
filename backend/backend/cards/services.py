from datetime import timedelta

import pandas as pd
from django.utils import timezone
from backend.cards.models import (
    Card,
    Deck,
    LightnerBox,
    LightnerBoxCard,
    StageInterval,
)

def upload_xls(file_uploaded, deck_name, user):
    

    df = pd.read_excel(file_uploaded, header=None)
    is_all = user.is_admin
    deck, created = Deck.objects.get_or_create(name=deck_name, defaults={'is_all': is_all, 'user': user})

    # ایجاد LightnerBox و StageInterval‌ها برای Deck جدید در صورت نبودن آن‌ها
    if created:
        lightner_box = LightnerBox.objects.create(user=user, deck=deck)
        
        default_intervals = {
            1: timedelta(days=1),
            2: timedelta(days=2),
            3: timedelta(days=4),
            4: timedelta(days=7),
            5: timedelta(days=14),
            6: timedelta(days=30),
            7: timedelta(days=60),
            8: timedelta(days=120),
        }
        stage_intervals = [
            StageInterval(
                lightner_box=lightner_box,
                stage=stage,
                interval=interval
            ) for stage, interval in default_intervals.items()
        ]
        StageInterval.objects.bulk_create(stage_intervals)
    else:
        lightner_box = LightnerBox.objects.get(deck=deck)

    cards_to_create = []
    data = {}
    
    for _, row in df.iterrows():
        cleaned_data = row[0].replace('<br>', '').replace("-", ".").strip()
        if cleaned_data:
            parts = cleaned_data.split('.')
            if len(parts) == 2:
                number, text = parts
                data.setdefault(number, []).append(text.strip())

    for k, v in data.items():
        if len(v) == 2:
            cards_to_create.append(
                Card(
                    deck=deck,
                    front_grammar=v[0],
                    back_grammar=v[1],
                )
            )
    
    if cards_to_create:
        created_cards = Card.objects.bulk_create(cards_to_create)
        
        # ایجاد LightnerBoxCard‌ها برای کارت‌های جدید
        lightner_box_cards = [
            LightnerBoxCard(
                lightner_box=lightner_box,
                card=card,
                stage=1,
                next_review=timezone.now()
            ) for card in created_cards
        ]
        LightnerBoxCard.objects.bulk_create(lightner_box_cards)
