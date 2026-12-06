import {
  button,
  cardGroupExample,
  check,
  demoCards,
  makeCard,
  status,
} from '../../lib/card-group-example.js';
import type { WarCardGroup } from '@warlockcode/warui';

const memory = new Map<string, string>();
const storage = {
  getItem: (key: string) => memory.get(key) ?? null,
  setItem: (key: string, value: string) => void memory.set(key, value),
  removeItem: (key: string) => void memory.delete(key),
};

export default cardGroupExample({
  featureId: 'CARD-A06-F10',
  title: 'Persistent expanded and selected state',
  expectedBehavior:
    'Expand some cards, then press Reload: the same cards are open again, read from storage.',
  controls: [check('persist-state', 'Persist state', true)],
  attributes: { label: 'Questions', 'storage-key': 'war-card-group-demo' },
  cards: demoCards('question', 4, { collapsible: '' }),
  apply(first, values, target) {
    let group = first;
    group.storage = storage;
    group.persistState = values['persist-state'] === true;
    const line = status(target, 'Nothing stored yet.');
    group.addEventListener('war-group-persist', (event) => {
      line.textContent = `Storage: ${(event as CustomEvent<{ action: string }>).detail.action}`;
    });
    button(target, 'Reload', () => {
      const doc = target.ownerDocument;
      const fresh = doc.createElement('war-card-group') as WarCardGroup;
      fresh.setAttribute('label', 'Questions');
      fresh.setAttribute('storage-key', 'war-card-group-demo');
      fresh.storage = storage;
      fresh.persistState = group.persistState;
      fresh.append(
        ...demoCards('question', 4, { collapsible: '' }).map((card) =>
          makeCard(doc, card),
        ),
      );
      fresh.addEventListener('war-group-persist', (event) => {
        line.textContent = `Storage: ${(event as CustomEvent<{ action: string }>).detail.action}`;
      });
      group.replaceWith(fresh);
      group = fresh;
    });
    button(target, 'Clear stored state', () => group.clearPersisted());
  },
});
