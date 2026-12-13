import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A03-F15',
  'Progressive enhancement from single column',
  'Until the element is ready the cards stack in one readable column; layout takes over after the first run.',
  {
    attributes: [['no-js-fallback', '']],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.layout();
      log(`ready=${s.hasAttribute('data-ready')}`);
      button('Reset to fallback', () => {
        s.removeAttribute('data-ready');
        log('single column shown');
      });
      button('Run layout', () => {
        s.layout();
        log(`ready=${s.hasAttribute('data-ready')}`);
      });
    },
    code: "await s.updateComplete;\ns.layout();\nlog(`ready=${s.hasAttribute('data-ready')}`);\nbutton('Reset to fallback', () => { s.removeAttribute('data-ready'); log('single column shown'); });\nbutton('Run layout', () => { s.layout(); log(`ready=${s.hasAttribute('data-ready')}`); });",
  },
);
