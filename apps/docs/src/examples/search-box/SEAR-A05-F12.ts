import { warSearchBoxDemo } from '../../lib/search-box-demo.js';

export default warSearchBoxDemo(
  'SEAR-A05-F12',
  'Testing and debugging helpers',
  'Helpers act like a user and the debug view shows the state.',
  {
    attributes: [
      ['label', 'Search'],
      ['debug', true],
      ['suggestions', 'Apple; Apricot; Banana'],
    ],
    actions: [
      [
        'warSearchBoxTestUtils.type("Ap")',
        async (box) => {
          const { warSearchBoxTestUtils } = await import('@warlockcode/warui');
          await warSearchBoxTestUtils.type(box, 'Ap');
        },
      ],
    ],
  },
);
