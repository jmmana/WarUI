import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A04-F10',
  title: 'Split content regions',
  expected:
    'Wide sheets show two regions side by side and narrow ones stack them, keeping input values.',
  props: { split: true, splitRatio: 2, desktopMaxWidth: '48rem' },
  body: (k) => [
    k.field('Main region'),
    k.el('div', { slot: 'aside' }, k.field('Side region')),
  ],
  inside: [
    [
      'Toggle width',
      (s) => {
        s.desktopMaxWidth = s.desktopMaxWidth === '48rem' ? '22rem' : '48rem';
      },
    ],
  ],
});
