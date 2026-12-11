import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A29-F11',
  'Strict CSP Mode Without Inline Styles',
  'All styling uses constructable stylesheets and the CSSOM, never a style attribute in markup.',
  {
    attributes: [['label', 'Strict CSP Mode Without Inline Styles']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      `'partStyles writes through the CSSOM, which strict CSP allows'`,
  },
);
