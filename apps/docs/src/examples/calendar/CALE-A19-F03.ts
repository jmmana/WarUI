import { createThemeExample, setDemoOptions } from '../../lib/calendar-theme-demo.js';
import { choice, toggle } from '../../lib/calendar-demo.js';

export default createThemeExample({
  id: 'CALE-A19-F03',
  title: 'Dark theme and auto',
  description: 'The dark tokens, and an auto mode that follows prefers-color-scheme live.',
  expected: 'In auto, the theme follows the system without reload and themechange is logged.',
  source: 'const calendar = new WarCalendar(host, { theme: \'auto\', styling: \'layers\' });\ncalendar.on(\'themechange\', ({ requested, resolved }) => console.log(requested, resolved));',
  api: [{ kind: 'Prop', name: 'theme', description: 'auto follows the system (light when it cannot tell); an explicit theme wins.', type: '\'auto\' | \'light\' | \'dark\' | \'high-contrast\' | string' }, { kind: 'Event', name: 'themechange', description: 'The resolved theme changed.', type: '{ requested: string; resolved: string }' }],
  options: { styling: 'layers' },
  controls: ({ doc, calendar, scope }) => {
    const badge = doc.createElement('output');
    calendar.on('themechange', ({ resolved }) => (badge.textContent = `Resolved: ${resolved}`));
    return [
      choice(doc, 'Theme', ['auto', 'light', 'dark'], 'auto', (theme) => setDemoOptions(calendar, { theme })),
      // Stands for the system setting: the same token the media query selects.
      toggle(doc, 'Simulate a dark system', false, (on) => scope.style.setProperty('color-scheme', on ? 'dark' : 'light')),
      badge,
    ];
  },
});
