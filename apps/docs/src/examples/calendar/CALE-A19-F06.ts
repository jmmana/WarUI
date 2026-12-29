import { createThemeExample, setDemoOptions } from '../../lib/calendar-theme-demo.js';
import { choice, slider, sampleEvents } from '../../lib/calendar-demo.js';

function createMany(count: number) {
  return sampleEvents().slice(0, 1).flatMap((event) => Array.from({ length: count }, (_, i) => ({ ...event, id: `m${i}`, title: `Shift ${i + 1}` })));
}

export default createThemeExample({
  id: 'CALE-A19-F06',
  title: 'Density',
  description: 'compact, standard and comfortable presets of the --war-cal-density-* tokens.',
  expected: 'Cells, chips and slot heights change; comfortable targets are 44px, compact 24px.',
  source: 'const calendar = new WarCalendar(host, { density: \'standard\', styling: \'layers\' });\ncalendar.on(\'densitychange\', ({ density }) => console.log(density));',
  api: [{ kind: 'Prop', name: 'density', description: '\'normal\' and \'standard\' are the same preset.', type: '\'compact\' | \'standard\' | \'comfortable\'' }, { kind: 'Event', name: 'densitychange', description: 'The density changed.', type: '{ density: string }' }],
  options: { density: 'standard', styling: 'layers', maxEventsPerDay: 'auto' },
  events: () => createMany(4),
  controls: ({ doc, calendar }) => [
    choice(doc, 'Density', ['compact', 'standard', 'comfortable'], 'standard', (density) => setDemoOptions(calendar, { density: density as 'compact' })),
    choice(doc, 'View', ['month', 'week'], 'month', (view) => setDemoOptions(calendar, { view: view as 'month' })),
    slider(doc, 'Events per day', 1, 8, 4, (count) => setDemoOptions(calendar, { events: createMany(count) })),
  ],
});
