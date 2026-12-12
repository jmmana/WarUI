import { selectDemo, many } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A14-F19',
  'Incremental data updates',
  'Replacing options keeps the scroll position.',
  {
    options: many,
    attributes: [['preserve-scroll-on-update', true]],
    actions: {
      'Replace options': (el) => {
        el.options = [...many];
      },
    },
  },
);
