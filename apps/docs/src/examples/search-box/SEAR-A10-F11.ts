import { warSearchBoxDemo } from '../../lib/search-box-demo.js';

export default warSearchBoxDemo(
  'SEAR-A10-F11',
  'Lazy loading and bundlers',
  'The element can be imported only when needed.',
  {
    attributes: [['label', 'Lazy']],
    actions: [
      [
        'loadSearchBox()',
        async (box) => {
          const { loadSearchBox } = await import('@warlockcode/warui');
          box.dataset.loaded =
            (await loadSearchBox()) === box.constructor
              ? 'registered'
              : 'another copy';
        },
      ],
    ],
    readout: (box) => `loader: ${box.dataset.loaded ?? 'not run'}`,
    script:
      "const { loadSearchBox } = await import('@warlockcode/warui');\nawait loadSearchBox();",
  },
);
