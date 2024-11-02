import pandas as pd
from backend.cards.models import Card, Deck

def upload_xls(file_uploaded, deck_name, user):
    df = pd.read_excel(file_uploaded, header=None)
    is_all = True if user.is_admin else False
    deck, _ = Deck.objects.get_or_create(name=deck_name, defaults={'is_all': is_all, 'user': user})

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
        Card.objects.bulk_create(cards_to_create)
