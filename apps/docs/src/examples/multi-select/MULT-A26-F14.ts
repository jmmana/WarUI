import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A26-F14',
  'Theming tokens playground with CSS export',
  'tokenManifest lists the tokens and a theme is CSS custom properties on the host.',
  [],
  {
    setup: (f) => {
      f.options = [
        'Apple',
        'Banana',
        'Cherry',
        'Date',
        'Elderberry',
        'Fig',
        'Grape',
        'Honeydew',
      ];
    },
    actions: [
      ['Tokens', (f) => ({ names: f.tokenManifest().map((t) => t.name) })],
      [
        'Rounder',
        (f) => {
          f.style.setProperty('--war-multiselect-panel-radius', '1rem');
        },
      ],
    ],
  },
);
