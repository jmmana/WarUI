import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A04-F12',
  title: 'Reusable content presets',
  expected:
    'A preset supplies detents and actions, explicit actions override them and typed values survive switching.',
  body: (k) => [k.field('Comment')],
  controls: [
    {
      type: 'select',
      name: 'preset',
      label: 'Preset',
      default: 'confirm',
      options: [
        { value: 'confirm', label: 'confirm' },
        { value: 'menu', label: 'menu' },
        { value: 'details', label: 'details' },
      ],
    },
  ],
  inside: [
    [
      'Override actions',
      (s) => {
        s.actions = [{ id: 'ok', label: 'Got it', primary: true }];
      },
    ],
  ],
});
