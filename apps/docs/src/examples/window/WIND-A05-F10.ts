import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A05-F10',
  title: 'Settings window',
  description: 'A side list of panels with search, apply, cancel and reset.',
  expected: 'Tick options, apply, and search for "sound".',
  windows: [{ open: false }],
  setup: ({ stage, button, log }) => {
    button('Open settings', async () => {
      const { settingsWindow } = await import('@warlockcode/warui');
      settingsWindow({
        container: stage,
        heading: 'Settings',
        boundary: 'parent',
        onApply: (v) => log(JSON.stringify(v)),
        panels: [
          {
            title: 'General',
            fields: [{ name: 'autosave', label: 'Autosave', value: true }],
          },
          {
            title: 'Alerts',
            fields: [{ name: 'sound', label: 'Play sound', value: false }],
          },
        ],
      });
    });
  },
});
