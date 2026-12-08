import { selectDemo, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A17-F04',
  'Light and Dark Themes',
  'Switch the surface tokens between light and dark.',
  {
    options: plain,
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
    actions: {
      Dark: (el) =>
        (el.style.cssText =
          '--war-color-surface: #111827; --war-color-on-surface: #f9fafb; --war-color-on-surface-muted: #9ca3af; --war-color-border: #4b5563'),
      Light: (el) => (el.style.cssText = ''),
    },
  },
);
