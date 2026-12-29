import { createThemeExample, setDemoOptions } from '../../lib/calendar-theme-demo.js';
import { choice, toggle, sampleEvents } from '../../lib/calendar-demo.js';

export default createThemeExample({
  id: 'CALE-A19-F02',
  title: 'Light theme',
  description: 'The reference token set. Import war-calendar-light.css, or set styling to layers.',
  expected: 'All views use the light tokens and the root carries data-war-theme="light".',
  source: 'import \'@warlockcode/warui-themes/calendar/war-calendar-light.css\';\nconst calendar = new WarCalendar(host, { styling: \'layers\' });',
  api: [{ kind: 'Prop', name: 'styling', description: '\'layers\' moves the built-in looks into cascade layers and applies the theme tokens. The default, \'inline\', keeps the 2.0 look.', type: '\'inline\' | \'layers\'' }],
  options: { styling: 'layers', theme: 'light' },
  controls: ({ doc, calendar }) => {
    let shown = true;
    return [
      choice(doc, 'View', ['month', 'week', 'day', 'agenda'], 'month', (view) => setDemoOptions(calendar, { view: view as 'month' })),
      toggle(doc, 'Show weekends', true, (on) => setDemoOptions(calendar, { hiddenDays: on ? [] : [0, 6] })),
      toggle(doc, 'Show sample events', true, () => {
        shown = !shown;
        setDemoOptions(calendar, { events: shown ? sampleEvents() : [] });
      }),
    ];
  },
});
