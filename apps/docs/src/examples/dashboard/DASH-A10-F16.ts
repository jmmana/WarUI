import { liveKeyboard } from '../../lib/dashboard-keyboard-example.js';

export default liveKeyboard(
  'DASH-A10-F16',
  'Configurable shortcut map',
  'Every binding can be changed or turned off; Tab and a trapping Escape are refused.',
  {
    code: "{ shortcuts: { toggleEdit: 'Alt+L', remove: null } }",
    setup({ keys, log, select, button, watch }) {
      let action: keyof ReturnType<typeof keys.getShortcuts> = 'toggleEdit';
      select(
        'Action',
        Object.keys(keys.getShortcuts()),
        action,
        (value) => (action = value as typeof action),
      );
      const capture = button('Press the new keys here', () => {});
      capture.addEventListener('keydown', (event) => {
        if (
          event.key === 'Tab' ||
          ['Control', 'Alt', 'Shift', 'Meta'].includes(event.key)
        )
          return;
        event.preventDefault();
        const held = [
          event.ctrlKey && 'Control',
          event.altKey && 'Alt',
          event.shiftKey && 'Shift',
          event.metaKey && 'Meta',
        ];
        const key = event.key === ' ' ? 'Space' : event.key;
        const rejected = keys.setShortcuts({
          [action]: [...held, key].filter(Boolean).join('+'),
        });
        log(
          rejected.length
            ? `refused ${rejected.join()}`
            : `${action}: ${keys.getShortcuts()[action].join()}`,
        );
      });
      button('Disable action', () => keys.setShortcuts({ [action]: null }));
      button('Reset to defaults', () => keys.setOptions({ shortcuts: {} }));
      button('Export map', () => log(JSON.stringify(keys.getShortcuts())));
      watch('shortcut');
    },
  },
);
