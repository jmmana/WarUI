import { liveKeyboard } from '../../lib/dashboard-keyboard-example.js';

export default liveKeyboard(
  'DASH-A10-F06',
  'Pick up, drop and cancel',
  'Space or Enter picks a panel up and drops it; Escape puts it back.',
  {
    code: '{}',
    isEditing: true,
    setup({ keys, s, toggle, select, watch }) {
      select('Grab key', ['both', 'Space', 'Enter'], 'both', (value) => {
        const list = value === 'both' ? ['Space', 'Enter'] : [value];
        keys.setShortcuts({ grab: list, drop: list });
      });
      toggle('Animate cancel', true, (value) =>
        s.style.setProperty(
          '--war-dash-duration-reflow',
          value ? '200ms' : '0ms',
        ),
      );
      watch('panel-grab', 'panel-drop', 'panel-grab-cancel', 'layout-change');
    },
  },
);
