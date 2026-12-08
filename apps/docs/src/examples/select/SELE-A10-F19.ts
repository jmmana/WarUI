import { selectDemo, numbered, later } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A10-F19',
  'Reposition on content change',
  'Loading more options re-evaluates the side.',
  {
    options: [],
    props: { loader: () => later(numbered, 900) },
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
  },
);
