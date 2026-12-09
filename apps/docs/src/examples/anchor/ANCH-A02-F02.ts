import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A02-F02',
  'Activation offset and threshold',
  'offset and threshold move the line where a section becomes active.',
  {
    setup: ({ d, button }) => {
      d.offset = 60;
      d.threshold = 10;
      button('offset 0', () => {
        d.offset = 0;
        d.measure();
      });
      button('offset 120', () => {
        d.offset = 120;
        d.measure();
      });
    },
    code: "d.offset = 60;\nd.threshold = 10;\nbutton('offset 0', () => { d.offset = 0; d.measure(); });\nbutton('offset 120', () => { d.offset = 120; d.measure(); });",
  },
);
