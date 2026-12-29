import { createColorField, createThemeExample, setDemoOptions } from '../../lib/calendar-theme-demo.js';
import { toggle, sampleEvents } from '../../lib/calendar-demo.js';

export default createThemeExample({
  id: 'CALE-A19-F14',
  title: 'Per-event styles',
  description: 'color, textColor, borderColor, classNames and the eventClassNames and eventStyle callbacks.',
  expected: 'Status styles apply; only the edited event changes; missing text colour is computed for contrast.',
  source: 'const calendar = new WarCalendar(host, {\n  eventClassNames: (event) => (event.extendedProps.status === \'tentative\' ? \'is-tentative\' : null),\n  eventStyle: (event) => (event.extendedProps.status === \'cancelled\' ? { opacity: \'0.7\' } : null),\n});',
  api: [{ kind: 'Prop', name: 'eventClassNames / eventStyle', description: 'Classes or styles per event and per instance. The event fields override the palette for that event only; forced colors ignore them.', type: '(event: EventApi) => ...' }],
  options: { view: 'week', styling: 'layers' },
  events: () => sampleEvents().map((event, i) => ({ ...event, status: ['confirmed', 'tentative', 'cancelled'][i % 3] })),
  controls: ({ doc, calendar }) => [
    toggle(doc, 'Status styles', true, (on) => setDemoOptions(calendar, { eventStyle: on ? (event) => (event.extendedProps['status'] === 'cancelled' ? { opacity: '0.6' } : null) : null })),
    createColorField(doc, 'Colour of the first event', '#ffee00', (color) => calendar.updateEvent('e1', { color })),
  ],
});
