import { selectDemo, numbered } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A17-F25',
  'Runtime Theme Switching without Flash',
  'Apply the stored theme before first paint, then switch without re-rendering.',
  {
    attributes: [['label', 'Theme']],
    options: ['light', 'dark', 'high-contrast'],
    actions: {
      dark: (el) => el.setAttribute('data-war-theme', 'dark'),
      light: (el) => el.setAttribute('data-war-theme', 'light'),
    },
    state: (el) => `theme: ${el.getAttribute('data-war-theme') ?? 'default'}`,
  },
);
