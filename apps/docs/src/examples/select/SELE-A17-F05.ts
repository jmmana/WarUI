import { selectDemo, numbered } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A17-F05',
  'Automatic Theme from System Preference',
  'auto follows prefers-color-scheme and reacts at runtime; light or dark overrides it.',
  {
    attributes: [['label', 'Theme']],
    options: ['Light', 'Dark'],
    actions: {
      auto: (el) => el.setAttribute('data-war-theme', 'auto'),
      'force light': (el) => el.setAttribute('data-war-theme', 'light'),
      'force dark': (el) => el.setAttribute('data-war-theme', 'dark'),
    },
    state: (el) =>
      `data-war-theme: ${el.getAttribute('data-war-theme') ?? 'unset'}`,
  },
);
