import { dataviewExample } from '../../lib/data-view-example.js';

export default dataviewExample({
  id: 'DATA-A12-F15',
  title: 'Deep Linking to Items',
  expected:
    'getItemLink builds a URL. Opening it scrolls to the item and highlights, selects or focuses it. A missing item fires war-item-not-found.',
  controls: [],
  attributes: () => [['layout', 'table']],
  setup(element, _values, log, button) {
    element.keyField = 'id';
    element.rowColumns = [
      { field: 'id', header: 'ID' },
      { field: 'name', header: 'Name' },
    ];
    element.data = Array.from({ length: 10 }, (_, id) => ({
      id,
      name: `Row ${id}`,
    }));
    element.stateOptions = {
      deepLink: { param: 'item', onResolve: 'highlight' },
    };
    element.addEventListener('war-item-revealed', (event) =>
      log(JSON.stringify((event as CustomEvent).detail)),
    );
    element.addEventListener('war-item-not-found', (event) =>
      log(JSON.stringify((event as CustomEvent).detail)),
    );
    button('Link to row 4', () => log(element.getItemLink(4)));
    button('Reveal row 7', () => void element.revealItem(7));
    button('Reveal missing', () => void element.revealItem(99));
  },
});
