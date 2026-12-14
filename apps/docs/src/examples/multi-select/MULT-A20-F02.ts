import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A20-F02',
  'Programmatic Focus and Blur',
  'focus() puts the caret in the search input.',
  [],
  {
    actions: [
      [
        'focus()',
        async (f) => {
          f.blur();
          f.focus();
          await f.updateComplete;
          const inner = f.shadowRoot?.activeElement;
          return {
            focusedPart: inner?.getAttribute('part') ?? null,
            tag: inner?.tagName.toLowerCase() ?? null,
          };
        },
      ],
    ],
  },
);
