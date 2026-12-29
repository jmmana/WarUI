import { liveKeyboard } from '../../lib/dashboard-keyboard-example.js';

export default liveKeyboard(
  'DASH-A10-F07',
  'Arrow-key move with live preview',
  'Arrows move the grabbed panel one step and the others reflow before the drop.',
  {
    code: '{ moveStep: 1 }',
    isEditing: true,
    setup({ keys, s, toggle, select, range, watch }) {
      range('Move step', 1, 3, 1, (moveStep) => keys.setOptions({ moveStep }));
      select('Collision', ['push', 'swap', 'none'], 'push', (value) =>
        Object.assign(s, { collisionStrategy: value }),
      );
      select('Compaction', ['vertical', 'none'], 'vertical', (value) =>
        Object.assign(s, { compactType: value }),
      );
      toggle('Ghost outline', true, (value) =>
        s.style.setProperty(
          '--war-dash-placeholder-opacity',
          value ? '1' : '0',
        ),
      );
      watch('panel-move-preview', 'action-refused');
    },
  },
);
