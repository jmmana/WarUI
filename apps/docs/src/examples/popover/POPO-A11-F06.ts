import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A11-F06',
  'Lazy loading of features',
  'Content loads on first use with a polite placeholder; a failure falls back to an error with retry.',
  {
    attributes: [],
    setup: ({ pop, stage, el, button, log }) => {
      let fail = true;
      pop.loadContent = async () => {
        await new Promise((done) => setTimeout(done, 300));
        if (fail) throw new Error('offline');
        return 'Editor loaded';
      };
      pop.addEventListener('war-error', () =>
        log('fallback shown: could not load'),
      );
      button('go online and retry', () => {
        fail = false;
        void pop.retry();
      });
    },
    code: "pop.loadContent = async () => (await import('./editor.js')).html;\\npop.addEventListener('war-error', showFallback); // then pop.retry()",
  },
);
