import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A01-F10',
  'Open on load and persistent state',
  'The tip opens once. Close it and reload: it stays closed until you reset the memory.',
  {
    attributes: [
      ['open-on-load', true],
      ['persist-key', 'popo-demo-tip'],
      ['persist-days', '7'],
      ['closable', true],
      ['heading', 'New feature'],
    ],
    setup: ({ pop, log, button }) => {
      button('Forget dismissal', () => {
        pop.resetPersistence();
        log('forgotten; reload to see the tip');
      });
    },
    code: "button('Forget dismissal', () => { pop.resetPersistence(); log('forgotten; reload to see the tip'); });",
  },
);
