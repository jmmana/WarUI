import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A11-F07',
  'Lazy content and code loading',
  'Items load on first open with a loading placeholder, and a failure falls back to an error state with retry.',
  {
    attributes: [['placeholder', 'Lazy']],
    setup: ({ drop, stage, el, button, log }) => {
      let fail = true;
      drop.loadItems = async () => {
        await new Promise((done) => setTimeout(done, 300));
        if (fail) throw new Error('offline');
        return [{ id: 'preview', label: 'Heavy preview' }];
      };
      drop.addEventListener('war-error', (e) =>
        log(`fallback: ${JSON.stringify((e as CustomEvent).detail)}`),
      );
      button('go online', () => {
        fail = false;
        void drop.retry();
        log('retrying');
      });
    },
    code: "drop.loadItems = async () => (await import('./preview.js')).items; // loads on first open\ndrop.addEventListener('war-error', showFallback);",
  },
);
