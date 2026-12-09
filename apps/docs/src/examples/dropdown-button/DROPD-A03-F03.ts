import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A03-F03',
  'Open on click, hover or context',
  'The menu can open on click, on hover or from the context menu.',
  {
    setup: ({ make }) => {
      for (const trigger of ['click', 'hover', 'context']) {
        const node = make({ label: `Open on ${trigger}` });
        node.trigger = trigger;
      }
    },
    code: "for (const trigger of ['click', 'hover', 'context']) {\n  const node = make({ label: `Open on ${trigger}` });\n  node.trigger = trigger;\n}",
  },
);
