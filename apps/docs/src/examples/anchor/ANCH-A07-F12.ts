import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A07-F12',
  'Vertical and complex scripts',
  'Vertical writing and line height suit complex scripts.',
  {
    setup: ({ d, button }) => {
      d.items = [
        { id: 'introduction', label: 'はじめに' },
        { id: 'usage', label: '使い方' },
      ];
      d.writingMode = 'vertical-rl';
      button('Taller lines', () =>
        d.style.setProperty('--war-anchor-line-height', '2'),
      );
    },
    code: "d.items = [{ id: 'introduction', label: 'はじめに' }, { id: 'usage', label: '使い方' }];\nd.writingMode = 'vertical-rl';\nbutton('Taller lines', () => d.style.setProperty('--war-anchor-line-height', '2'));",
  },
);
