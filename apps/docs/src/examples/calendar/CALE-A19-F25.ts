import { createThemeExample, setDemoOptions } from '../../lib/calendar-theme-demo.js';
import { choice } from '../../lib/calendar-demo.js';

export default createThemeExample({
  id: 'CALE-A19-F25',
  title: 'RTL and logical properties',
  description: 'Spacing, borders and positions are logical, so right to left mirrors.',
  expected: 'The layout mirrors, the accent bar changes side and the arrows swap.',
  source: 'const calendar = new WarCalendar(host, { direction: \'rtl\', locale: \'ar\', styling: \'layers\' });\nhost.style.setProperty(\'--war-cal-event-accent-inline-start\', \'4px\');',
  api: [{ kind: 'Prop', name: 'direction', description: 'Or the dir attribute of an ancestor. Arrow keys follow the visual direction.', type: '\'ltr\' | \'rtl\' | \'auto\'' }, { kind: 'CSS custom property', name: '--war-cal-event-accent-inline-start', description: 'Accent bar on the start side of events.', type: 'length' }],
  options: { view: 'week', styling: 'layers', direction: 'ltr' },
  controls: ({ doc, calendar, scope }) => {
    scope.style.setProperty('--war-cal-event-accent-inline-start', '4px');
    return [
      choice(doc, 'Direction', ['ltr', 'rtl'], 'ltr', (direction) => setDemoOptions(calendar, { direction: direction as 'rtl' })),
      choice(doc, 'Locale', ['en-US', 'ar', 'he'], 'en-US', (locale) => setDemoOptions(calendar, { locale })),
    ];
  },
});
