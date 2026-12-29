import { liveKeyboard } from '../../lib/dashboard-keyboard-example.js';

export default liveKeyboard(
  'DASH-A10-F05',
  'Keyboard toggle for edit mode',
  'Control+Alt+E or the button switches edit mode and keeps the focused panel.',
  {
    code: "{ toggleButton: editButton, shortcuts: { toggleEdit: 'Control+Alt+E' } }",
    setup({ keys, s, button, toggle, select, watch }) {
      const edit = button('Edit layout', () => {});
      keys.setOptions({ toggleButton: edit });
      toggle('Editing allowed', true, (value) =>
        keys.setOptions({ canEdit: value }),
      );
      const combo = select(
        'Toggle shortcut',
        ['Control+Alt+E', 'Alt+L', 'Control+E'],
        'Control+Alt+E',
        (value) => keys.setShortcuts({ toggleEdit: value }),
      );
      combo.title = 'shortcuts.toggleEdit';
      watch('keyboard-mode-change');
    },
  },
);
