import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A04-F04',
  title: 'Independent header tools',
  expected:
    'Header tools act on their own: refresh logs once and the menu opens without closing the sheet.',
  body: (k) => [
    k.el(
      'span',
      { slot: 'tools' },
      k.button('Refresh', () => k.log('refresh')),
      k.el(
        'details',
        { style: 'display:inline-block' },
        k.el('summary', {}, 'Menu'),
        'Rename, Share',
      ),
    ),
    k.p('Tools live next to the close button.'),
  ],
  controls: [
    {
      type: 'checkbox',
      name: 'closeButton',
      label: 'Close button',
      default: true,
    },
  ],
});
