import { liveKeyboard } from '../../lib/dashboard-keyboard-example.js';

export default liveKeyboard(
  'DASH-A10-F04',
  'Visible, themeable focus indicators',
  'The ring is at least 2px, uses Highlight in forced colors and is not clipped at the edges.',
  {
    code: "{ focusIndicatorMode: 'focus-visible' }",
    setup({ keys, s, select, range }) {
      select(
        'Indicator',
        ['focus-visible', 'always'],
        'focus-visible',
        (value) => keys.setOptions({ focusIndicatorMode: value as never }),
      );
      range('Ring width', 1, 6, 2, (px) =>
        s.style.setProperty('--war-dash-focus-width', `${px}px`),
      );
      range('Ring offset', 0, 6, 2, (px) =>
        s.style.setProperty('--war-dash-focus-offset', `${px}px`),
      );
      select('Theme', ['light', 'dark', 'high-contrast'], 'light', (name) =>
        s.setTheme(name as 'light'),
      );
    },
  },
);
