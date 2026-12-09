import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A11-F12',
  'Controlled open',
  'The open property drives the popup.',
  {
    actions: {
      'open = true': (e) => {
        e.open = true;
      },
      'open = false': (e) => {
        e.open = false;
      },
    },
    state: (e) => `open: ${String(e.open)}`,
  },
);
