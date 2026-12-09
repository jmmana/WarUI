import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A03-F11',
  'Custom overlays',
  'Your own content sits over the images.',
  {
    setup: ({ s, el }) => {
      s.append(
        el('strong', 'DRAFT', {
          slot: 'overlay',
          style: 'position:absolute;inset:auto 0 .5rem 0;text-align:center',
        }),
      );
    },
    code: "s.append(el('strong', 'DRAFT', { slot: 'overlay', style: 'position:absolute;inset:auto 0 .5rem 0;text-align:center' }));",
  },
);
