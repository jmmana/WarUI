import { createThemeExample } from '../../lib/calendar-theme-demo.js';
import { action } from '../../lib/calendar-demo.js';
import { createCalendarTheme } from '@warlockcode/warui';

export default createThemeExample({
  id: 'CALE-A19-F05',
  title: 'Runtime themes',
  description: 'Switch and register themes without remounting.',
  expected: 'Date, view, selection and scroll stay. A registered ocean theme joins the list.',
  source: 'createCalendarTheme(\'ocean\', { \'body-bg\': \'#001f3f\', fg: \'#e8f4ff\' });\ncalendar.setTheme(\'ocean\');',
  api: [{ kind: 'Method', name: 'setTheme', description: 'Switches the theme; an unknown name warns and keeps the current one. Focus does not move.', type: '(theme: string) => void' }, { kind: 'Method', name: 'createCalendarTheme', description: 'Registers a theme (the registerTheme of the specification). Built-in names are rejected.', type: '(name: string, tokens: Record<string, string>) => boolean' }, { kind: 'Event', name: 'themechange', description: 'The theme changed.', type: '{ requested: string; resolved: string }' }],
  options: { view: 'week', selectable: true, styling: 'layers', scrollTime: '14:00' },
  controls: ({ doc, calendar, log }) => [
    ...['light', 'dark', 'high-contrast', 'ocean'].map((theme) => action(doc, theme, () => calendar.setTheme(theme))),
    action(doc, 'Register custom theme', () => {
      const isAdded = createCalendarTheme('ocean', { 'body-bg': '#001f3f', fg: '#e8f4ff', 'header-bg': '#003b73' });
      log(isAdded ? 'ocean registered' : 'name rejected');
    }),
  ],
});
