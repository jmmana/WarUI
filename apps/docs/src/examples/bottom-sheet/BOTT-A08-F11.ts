import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A08-F11',
  title:
    'Density presets (density="compact" | "comfortable") for dense lists vs. touch sheets',
  expected:
    'Compact and comfortable spacing keep 44 pixel targets; unset, the global configuration decides.',
  controls: [
    {
      type: 'select',
      name: 'density',
      label: 'Density',
      default: 'compact',
      options: [
        { value: '', label: 'from WarUIConfig' },
        { value: 'compact', label: 'compact' },
        { value: 'comfortable', label: 'comfortable' },
      ],
    },
  ],
  body: (k) => k.rows(3),
});
