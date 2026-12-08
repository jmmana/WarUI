import { appearanceExample } from '../../lib/tooltip-appearance-example.js';
import { choice, demo } from '../../lib/tooltip-example.js';

export default appearanceExample(
  {
    featureId: 'TOOL-A08-F03',
    title: 'High-contrast theme',
    description:
      'theme="high-contrast" gives the bubble a thick border, a three pixel focus ring and enhanced contrast, independent of the system setting.',
    expectedBehavior:
      'Switch to high-contrast. The border and the focus ring become stronger; severity text labels stay.',
    controls: [
      choice('theme', 'Theme', 'high-contrast', [
        'light',
        'dark',
        'high-contrast',
      ]),
      choice('type', 'Status', 'warning', [
        'default',
        'info',
        'warning',
        'error',
      ]),
    ],
    render(target, { theme, type }) {
      const { button, tip } = demo(target);
      tip(button('Delete account'), {
        content: 'This cannot be undone.',
        theme: theme === 'light' || theme === 'dark' ? theme : 'high-contrast',
        type: ['info', 'warning', 'error'].includes(String(type))
          ? (type as 'info' | 'warning' | 'error')
          : 'default',
        open: true,
      });
    },
  },
  '<button type="button">Delete account</button>',
  [
    ['theme', 'high-contrast'],
    ['type', 'warning'],
    ['content', 'This cannot be undone.'],
  ],
);
