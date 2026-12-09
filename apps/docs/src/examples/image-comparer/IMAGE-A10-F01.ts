import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A10-F01',
  'Plain JavaScript usage',
  'A standard element with properties, events and methods.',
  {
    setup: ({ s, log, button }) => {
      s.addEventListener('war-change', () => log('war-change'));
      button('Move divider', () => {
        s.setPosition(s.position === 70 ? 30 : 70);
      });
    },
    code: "s.addEventListener('war-change', () => log('war-change'));\nbutton('Move divider', () => { s.setPosition(s.position === 70 ? 30 : 70); });",
  },
);
