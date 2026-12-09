import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A09-F10',
  'Test hooks and stable selectors',
  'Exposes stable test identifiers, a state snapshot and a log of recent events, so end-to-end and unit tests find parts and check behaviour without relying on markup.',
  {
    attributes: [['data-testid', 'demo']],
    setup: async (demo) => {
      const { s, log, button, doc } = demo;
      button('Find by test id', () =>
        log('found: ' + (doc.querySelector('[data-testid=demo]') === s)),
      );
      button('Event log', () => {
        s.move(0, 1);
        log(
          s
            .getEventLog()
            .slice(-3)
            .map((e) => e.type)
            .join(', '),
        );
      });
    },
    code: "button('Find by test id', () => log('found: ' + (doc.querySelector('[data-testid=demo]') === s)));\nbutton('Event log', () => { s.move(0, 1); log(s.getEventLog().slice(-3).map((e) => e.type).join(', ')); });",
  },
);
