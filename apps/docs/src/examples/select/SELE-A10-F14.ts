import { selectDemo, numbered } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A10-F14',
  'Fit available height',
  'The list shrinks to the space left in the viewport.',
  {
    options: numbered,
    props: { pageSize: 5 },
    actions: {
      'Move to screen bottom and open': (e) => {
        e.scrollIntoView({ block: 'end' });
        e.show();
      },
      'Move to screen top and open': (e) => {
        e.scrollIntoView({ block: 'start' });
        e.show();
      },
    },
    setup: (e) => e.style.setProperty('--war-select-max-height', '100rem'),
  },
);
