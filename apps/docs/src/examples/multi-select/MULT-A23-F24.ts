import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A23-F24',
  'Hybrid and input-modality-aware behaviour',
  'modality-aware opens as a sheet after a touch even on a wide screen.',
  [['modality-aware', true]],
  {
    setup: (f) => {
      f.options = Array.from({ length: 8 }, (_, i) => `Option ${i + 1}`);
    },
    actions: [
      [
        'Touch',
        (f) => {
          f.noteModality('touch');
          return { mode: f.panelModeResolved };
        },
      ],
      [
        'Mouse',
        (f) => {
          f.noteModality('mouse');
          return { mode: f.panelModeResolved };
        },
      ],
    ],
  },
);
