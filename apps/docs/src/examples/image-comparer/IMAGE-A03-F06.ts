import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A03-F06',
  'Divider line and shadow',
  'Parts style the divider line and its shadow.',
  {
    setup: ({ stage, el }) => {
      stage.append(
        el(
          'style',
          'war-image-comparer::part(divider) { background: #f97316; box-shadow: 0 0 1rem #000; }',
        ),
      );
    },
    code: "stage.append(el('style', 'war-image-comparer::part(divider) { background: #f97316; box-shadow: 0 0 1rem #000; }'));",
  },
);
