import { cardExample, choice } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A09-F06',
  title: 'Pluralisation of status and empty messages',
  expectedBehavior:
    'The selection status uses the plural category of the chosen locale for the number of selected cards.',
  controls: [
    choice('lang', 'Locale', 'ru', ['en', 'es', 'ru', 'ar']),
    choice('count', 'Selected', '2', ['1', '2', '5']),
  ],
  attributes: { heading: 'Item', selectable: '' },
  group: (card, values) => {
    const row = document.createElement('div');
    row.style.display = 'flex';
    row.style.gap = '8px';
    const total = 5;
    const selected = Number(values.count ?? 2);
    for (let i = 0; i < total; i += 1) {
      const item = card.cloneNode(true) as HTMLElement;
      item.setAttribute('lang', String(values.lang ?? 'ru'));
      item.setAttribute('heading', `Item ${i + 1}`);
      if (i < selected) item.setAttribute('selected', '');
      row.append(item);
    }
    return row;
  },
});
