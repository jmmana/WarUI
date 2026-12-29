import { choice } from '../../lib/element-example.js';
import { createLanguageExample } from '../../lib/property-grid-language-example.js';

export default createLanguageExample({
  id: 'PROP-A24-F15',
  title: 'Direction with automatic detection',
  expected:
    'auto takes the dir around the grid, else the script of the locale.',
  code: "grid.layoutDirection = 'auto';\napi.getResolvedDirection();",
  locales: ['en-US', 'ar-EG', 'he-IL'],
  controls: [
    choice('direction', 'layoutDirection', 'auto', ['auto', 'ltr', 'rtl']),
  ],
  grid: (values) => ({
    value: { width: 1234.5, opacity: 0.75, offset: -42 },
    layoutDirection: values['direction'] as 'auto' | 'ltr' | 'rtl',
  }),
  run: (_grid, api, log) => log(api.getResolvedDirection()),
});
