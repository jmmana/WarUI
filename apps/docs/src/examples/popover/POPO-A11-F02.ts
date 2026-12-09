import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A11-F02',
  'Large data sets',
  'A thousand items stay light: only the first are rendered and the rest is summarised as readable text.',
  {
    attributes: [
      ['pattern', 'menu'],
      ['max-items', '25'],
      ['duration', '0'],
    ],
    setup: ({ pop, stage, el, button, log }) => {
      const size = el('input', '', {
        type: 'range',
        min: '100',
        max: '100000',
        step: '100',
        value: '1000',
        'aria-label': 'Data size',
      }) as HTMLInputElement;
      const build = () => {
        const n = Number(size.value);
        const start = performance.now();
        pop.items = Array.from({ length: n }, (_, i) => ({
          id: `${i}`,
          label: `Item ${i + 1}`,
        }));
        void pop.updateComplete.then(() =>
          log(
            `${n} items, ${pop.shadowRoot!.querySelectorAll('[part="item"]').length} rendered, ${(performance.now() - start).toFixed(0)} ms`,
          ),
        );
      };
      size.addEventListener('change', build);
      stage.append(size);
      build();
    },
    code: "pop.maxItems = 25; // the rest becomes the text 'Showing 25 of 1000'",
  },
);
