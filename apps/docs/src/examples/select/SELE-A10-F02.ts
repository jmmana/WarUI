import { selectDemo, numbered } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A10-F02',
  'Placement',
  'Switch between the four placements.',
  {
    options: numbered.slice(0, 5),
    actions: {
      'bottom-start': (e) => {
        e.placement = 'bottom-start';
        e.show();
      },
      'bottom-end': (e) => {
        e.placement = 'bottom-end';
        e.show();
      },
      'top-start': (e) => {
        e.placement = 'top-start';
        e.show();
      },
      'top-end': (e) => {
        e.placement = 'top-end';
        e.show();
      },
    },
  },
);
