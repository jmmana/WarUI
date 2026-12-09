import { cardExample, choice } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A11-F08',
  title: 'Virtualised card lists and grids',
  expectedBehavior:
    'A list of thousands of cards keeps only the window near the viewport in the DOM, and each rendered item exposes its position and the total.',
  controls: [
    choice('total', 'Total cards', '5000', ['500', '5000', '50000']),
    choice('overscan', 'Overscan', '3', ['0', '3', '10']),
  ],
  attributes: {},
  group: (_card, values) => {
    const doc = _card.ownerDocument;
    const group = doc.createElement('war-card-group') as HTMLElement & {
      items: string[];
      renderItem: (item: unknown, index: number) => HTMLElement;
    };
    group.setAttribute('virtual', '');
    group.setAttribute('virtual-height', '300px');
    group.setAttribute('estimate-size', '90');
    group.setAttribute('overscan', String(values['overscan'] ?? 3));
    group.setAttribute('label', 'Catalogue');
    group.items = Array.from(
      { length: Number(values['total'] ?? 5000) },
      (_, i) => `Product ${i + 1}`,
    );
    group.renderItem = (item) => {
      const card = doc.createElement('war-card');
      card.setAttribute('heading', String(item));
      return card;
    };
    return group;
  },
  sourceAttributes: {
    virtual: true,
    'virtual-height': '300px',
    overscan: '3',
    'estimate-size': '90',
  },
});
