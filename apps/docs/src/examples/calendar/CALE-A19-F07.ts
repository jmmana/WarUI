import { createThemeExample } from '../../lib/calendar-theme-demo.js';
import { choice, slider } from '../../lib/calendar-demo.js';

export default createThemeExample({
  id: 'CALE-A19-F07',
  title: 'Typography tokens',
  description: 'Font family, size ramp, weights, line heights and line clamp.',
  expected: 'Text scales from the base size in rem; times and day numbers use tabular numerals.',
  source: 'host.style.setProperty(\'--war-cal-font-size-base\', \'1rem\');\nhost.style.setProperty(\'--war-cal-event-line-clamp\', \'2\');',
  api: [{ kind: 'CSS custom property', name: '--war-cal-font-size-base', description: 'Every other size is a ratio of it: title 1.25, day 1, label and event 0.857.', type: 'length (rem)' }, { kind: 'CSS custom property', name: '--war-cal-event-line-clamp', description: 'Lines of an event title; the accessible name keeps the whole title.', type: 'number' }],
  options: { view: 'week', styling: 'layers' },
  controls: ({ doc, scope }) => {
    const set = (name: string, value: string): void => scope.style.setProperty(`--war-cal-${name}`, value);
    return [
      choice(doc, 'Font family', ['system-ui', 'Georgia', 'monospace'], 'system-ui', (value) => set('font-family', value)),
      slider(doc, 'Base size (px)', 12, 24, 14, (value) => set('font-size-base', `${value / 16}rem`)),
      choice(doc, 'Header weight', ['400', '600', '800'], '600', (value) => set('font-weight-header', value)),
      slider(doc, 'Event title lines', 1, 4, 1, (value) => set('event-line-clamp', String(value))),
    ];
  },
});
