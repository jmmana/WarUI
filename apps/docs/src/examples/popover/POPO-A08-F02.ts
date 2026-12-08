import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A08-F02',
  'Light, dark and auto themes',
  'Switch the theme of the region with the control above, or invert one popover.',
  {
    attributes: [['content', 'Theme']],
    setup: ({ pop, button }) => {
      button('data-war-theme dark', () =>
        pop.setAttribute('data-war-theme', 'dark'),
      );
      button('data-war-theme light', () =>
        pop.setAttribute('data-war-theme', 'light'),
      );
    },
    code: "button('data-war-theme dark', () => pop.setAttribute('data-war-theme', 'dark'));\nbutton('data-war-theme light', () => pop.setAttribute('data-war-theme', 'light'));",
  },
);
