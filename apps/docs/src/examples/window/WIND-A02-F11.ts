import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A02-F11',
  title: 'Size presets and aspect modes',
  description:
    'Named sizes from data, optionally keeping an aspect ratio for media.',
  expected: 'Switch presets; the video ratio stays 16:9.',
  windows: [
    {
      aspectRatio: 16 / 9,
      resizable: true,
      sizePresets: {
        small: { width: 240, height: 135 },
        medium: { width: 400, height: 225 },
        large: { width: 560, height: 315 },
      },
    },
  ],
  setup: ({ win, button }) => {
    for (const name of ['small', 'medium', 'large'])
      button(name, () => win.applyPreset(name));
  },
});
