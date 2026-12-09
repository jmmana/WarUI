import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A09-F03',
  'Incremental updates and animation',
  'updateItem changes one link; spy can be paused.',
  {
    setup: ({ d, log, button }) => {
      let n = 0;
      button('Update a badge', () =>
        d.updateItem('usage', { badge: String(++n) }),
      );
      button('Pause or resume spy', () => {
        d.spy = !d.spy;
        log(`spy: ${d.spy}`);
      });
    },
    code: "let n = 0;\nbutton('Update a badge', () => d.updateItem('usage', { badge: String(++n) }));\nbutton('Pause or resume spy', () => { d.spy = !d.spy; log(`spy: ${d.spy}`); });",
  },
);
