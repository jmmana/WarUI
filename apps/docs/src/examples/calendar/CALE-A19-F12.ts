import { createThemeExample } from '../../lib/calendar-theme-demo.js';
import { choice, toggle } from '../../lib/calendar-demo.js';

export default createThemeExample({
  id: 'CALE-A19-F12',
  title: 'State attributes',
  description: 'data-today, -selected, -weekend, -outside-month, -disabled, -dragging, -past and -all-day.',
  expected: 'Your CSS applies live; ARIA states stay as they were.',
  source: 'const calendar = new WarCalendar(host, { classNames: {} });\n// .war-calendar [data-past] { opacity: 0.6 }',
  api: [{ kind: 'Prop', name: 'data-*', description: 'today, past, weekend on dated parts; outside-month and disabled on day cells; selected on cells and slots; dragging and all-day on events. Semver covers them.', type: 'attribute' }],
  options: { selectable: true, classNames: {} },
  controls: ({ doc, scope }) => {
    const style = doc.createElement('style');
    const area = doc.createElement('textarea');
    area.setAttribute('aria-label', 'CSS of the states');
    area.rows = 4;
    area.value = style.textContent = '[data-past] { opacity: 0.6; } [data-weekend] { background: #fff7ed !important; }';
    area.addEventListener('input', () => (style.textContent = area.value));
    const states = ['today', 'past', 'weekend', 'outside-month', 'selected', 'dragging'];
    return [
      area,
      style,
      choice(doc, 'Preview state', ['none', ...states], 'none', (state) => {
        style.textContent = state === 'none' ? area.value : `${area.value} [data-${state}] { outline: 2px solid #d946ef; }`;
      }),
      toggle(doc, 'Emulate drag', false, (on) => scope.querySelector('[data-part="event"]')?.toggleAttribute('data-dragging', on)),
    ];
  },
});
