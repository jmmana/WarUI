import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A10-F11',
  'Lazy loading and bundlers',
  'Content loads on first open only, once, with a placeholder; the element itself is defined lazily.',
  {
    attributes: [],
    setup: ({ pop, stage, el, button, log }) => {
      let loads = 0;
      pop.loadContent = async () => {
        loads += 1;
        await new Promise((done) => setTimeout(done, 200));
        log(`module loaded (call ${loads})`);
        return 'Heavy content';
      };
      void customElements
        .whenDefined('war-popover')
        .then(() => log('war-popover defined'));
      button(
        'open, close, open',
        () =>
          void pop
            .show()
            .then(() => pop.hide())
            .then(() => pop.show()),
      );
    },
    code: "pop.loadContent = async () => (await import('./heavy.js')).default; // first open only",
  },
);
