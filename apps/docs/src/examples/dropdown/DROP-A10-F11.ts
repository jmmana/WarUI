import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A10-F11',
  'Lazy loading and bundlers',
  'The element loads on demand and its items load on first open only, once.',
  {
    attributes: [['placeholder', 'Lazy']],
    setup: ({ drop, stage, el, button, log }) => {
      let loads = 0;
      drop.loadItems = async () => {
        loads += 1;
        await new Promise((done) => setTimeout(done, 50));
        log(`items loaded (call ${loads})`);
        return [{ id: 'heavy', label: 'Loaded on demand' }];
      };
      void customElements
        .whenDefined('war-dropdown')
        .then(() => log('war-dropdown defined: upgrade is lazy-safe'));
      button('toggle twice', () => {
        void drop
          .show()
          .then(() => drop.hide())
          .then(() => drop.show());
      });
    },
    code: "await import('@warlockcode/warui'); // or a script tag per component\ndrop.loadItems = async () => (await import('./items.js')).items; // runs on first open only",
  },
);
