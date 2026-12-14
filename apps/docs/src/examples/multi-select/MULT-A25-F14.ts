import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A25-F14',
  'Visual regression state gallery',
  'stateCatalog lists the states the gallery renders and applyCatalogState sets one.',
  [],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Date'];
      f.label = 'Fruit';
      f.value = ['Apple', 'Banana'];
    },
    actions: [
      ['Catalog', (f) => ({ states: f.stateCatalog() })],
      ['Disabled', (f) => ({ ok: f.applyCatalogState('disabled') })],
      ['Readonly', (f) => ({ ok: f.applyCatalogState('readonly') })],
      ['Max reached', (f) => ({ ok: f.applyCatalogState('max-reached') })],
    ],
  },
);
