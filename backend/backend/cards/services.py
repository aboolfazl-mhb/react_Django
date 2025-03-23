from datetime import timedelta

import pandas as pd
from django.contrib.auth.models import Group
from django.utils import timezone

from backend.cards.models import (
    Card,
    Deck,
    LightnerBox,
    LightnerBoxCard,
    StageInterval,
)


def upload_xls(file_uploaded, deck_name, user, group_ids):
    df = pd.read_excel(file_uploaded, header=None)
    is_all = user.is_admin
    if group_ids:
        groups = Group.objects.filter(id__in=group_ids)
        deck, created = Deck.objects.get_or_create(
            name=deck_name,
            defaults={
                'is_all': is_all,
                'user': user,
            }
        )
        deck.group.set(groups)

    else:
        deck, created = Deck.objects.get_or_create(
            name=deck_name,
            defaults={
                'is_all': is_all,
                'user': user,
            }
        )
    if created:
        lightner_box = LightnerBox.objects.create(user=user, deck=deck)
        
        default_intervals = {
            1: timedelta(days=0),
            2: timedelta(days=0),
            3: timedelta(days=2),
            4: timedelta(days=4),
            5: timedelta(days=8),
            6: timedelta(days=16),
            7: timedelta(days=32),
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
    rows = df.iterrows()

    try:
        first_index, first_row = next(rows)
    
        # Check if the second column in the first row has a value
        
        if first_row[1] != "nan":
            n = 1  # Initialize a counter for numbering the entries
            
            # Iterate over the remaining rows
            for _, row in rows:
                data1 = str(row[0])  # Extract data from the first column
                data2 = str(row[1])  # Extract data from the second column
                if data1 == "nan" or data2 == "nan":
                    continue
                # Check if both data1 and data2 are not empty or None
                if data1 and data2:
                    data[n] = [data1, data2]  # Store the data in the dictionary
                    n += 1  # Increment the counter
        else:
            # Process the first row in the 'else' condition
            cleaned_data = first_row[0].replace('<br>', '').replace("-", ".").strip()
            if cleaned_data:
                parts = cleaned_data.split('.')
                if len(parts) == 2:
                    number, text = parts
                    data.setdefault(number, []).append(text.strip())
            
            # Iterate over the remaining rows
            for _, row in rows:
                cleaned_data = row[0].replace('<br>', '').replace("-", ".").strip()
                if cleaned_data:
                    parts = cleaned_data.split('.')
                    if len(parts) == 2:
                        number, text = parts
                        data.setdefault(number, []).append(text.strip())

    except StopIteration:
        raise StopIteration("The DataFrame is empty.")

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
        
        lightner_box_cards = [
            LightnerBoxCard(
                lightner_box=lightner_box,
                card=card,
                stage=1,
                next_review=timezone.now()
            ) for card in created_cards
        ]
        LightnerBoxCard.objects.bulk_create(lightner_box_cards)
