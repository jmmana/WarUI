import {
  cardGroupExample,
  number,
  status,
} from '../../lib/card-group-example.js';

export default cardGroupExample({
  featureId: 'CARD-A06-F07',
  title: 'Virtualised card lists',
  expectedBehavior:
    'Thousands of cards scroll while only a window of them exists in the DOM.',
  controls: [
    number('total', 'Total cards', 5000, 1, 100000),
    number('overscan', 'Overscan', 3, 0, 20),
  ],
  attributes: {
    virtual: '',
    label: 'Catalogue',
    'virtual-height': '320px',
    'estimate-size': '88',
  },
  cards: [],
  apply(group, values, target) {
    group.overscan = Number(values['overscan']);
    group.items = Array.from(
      { length: Number(values['total']) },
      (_, index) => `Product ${index + 1}`,
    );
    group.renderItem = (item) => {
      const card = target.ownerDocument.createElement('war-card');
      card.setAttribute('heading', String(item));
      return card;
    };
    const line = status(target);
    const count = (): void => {
      line.textContent = `${group.shadowRoot?.querySelectorAll('war-card').length ?? 0} of ${group.items.length} cards in the DOM`;
    };
    group.addEventListener('scroll', count, true);
    void group.updateComplete.then(count);
  },
});
