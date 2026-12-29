import { createThemeExample } from '../../lib/calendar-theme-demo.js';
import { action, choice, sampleEvents } from '../../lib/calendar-demo.js';
import { WarCalendar } from '@warlockcode/warui';

export default createThemeExample({
  id: 'CALE-A19-F24',
  title: 'Scoped themes and portals',
  description: 'Each calendar, and its popovers wherever they are rendered, has its own theme.',
  expected: 'The two calendars and their popovers do not affect each other.',
  source: 'const calendar = new WarCalendar(host, { theme: \'dark\', portalContainer: document.body });',
  api: [{ kind: 'Prop', name: 'portalContainer', description: 'Popovers move there with the theme, density and tokens of their calendar, which win over a theme of the container.', type: 'HTMLElement | null' }],
  options: { theme: 'dark', styling: 'layers', maxEventsPerDay: 1, portalContainer: typeof document === 'undefined' ? null : document.body },
  controls: ({ doc, calendar, scope }) => {
    const other = doc.createElement('div');
    scope.append(other);
    const second = new WarCalendar(other, { view: 'week', events: sampleEvents(), theme: 'light', styling: 'layers' });
    second.mount();
    return [
      choice(doc, 'Theme of calendar A', ['dark', 'light', 'high-contrast'], 'dark', (theme) => calendar.setTheme(theme)),
      choice(doc, 'Theme of calendar B', ['light', 'dark', 'high-contrast'], 'light', (theme) => second.setTheme(theme)),
      action(doc, 'Open popover of A', () => scope.querySelector<HTMLButtonElement>('.war-calendar__more')?.click()),
    ];
  },
});
