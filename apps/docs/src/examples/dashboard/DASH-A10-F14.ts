import { liveKeyboard } from '../../lib/dashboard-keyboard-example.js';

export default liveKeyboard(
  'DASH-A10-F14',
  'Maximize and restore',
  'The others are inert while one panel is maximized; Escape restores it and returns focus.',
  {
    code: "{ maximizePresentation: 'overlay' }",
    setup({ keys, s, select, watch }) {
      select('Presentation', ['overlay', 'in-place'], 'overlay', (value) =>
        keys.setOptions({ maximizePresentation: value as never }),
      );
      select('Return focus to', ['trigger', 'panel'], 'trigger', (value) =>
        keys.setOptions({ maximizeReturnFocus: value as never }),
      );
      s.items = s.items.map((item) => ({
        ...item,
        actions: [{ id: 'maximize', label: 'Maximize' }],
      }));
      watch('panel-maximize', 'panel-restore');
    },
  },
);
