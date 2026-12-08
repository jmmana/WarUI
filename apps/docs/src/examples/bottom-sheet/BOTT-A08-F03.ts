import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A08-F03',
  title: 'Automatic light & dark theme synchronization',
  expected:
    'In auto the sheet follows data-theme or .dark on an ancestor; light and dark override it.',
  controls: [
    {
      type: 'select',
      name: 'theme',
      label: 'Theme',
      default: 'auto',
      options: ['auto', 'light', 'dark'].map((v) => ({ value: v, label: v })),
    },
  ],
  inside: [
    [
      'Toggle ancestor theme',
      (_s, k) => {
        k.stage.dataset.theme =
          k.stage.dataset.theme === 'dark' ? 'light' : 'dark';
      },
    ],
  ],
});
