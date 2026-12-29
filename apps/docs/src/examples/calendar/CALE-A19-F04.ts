import { createThemeExample, setDemoOptions } from '../../lib/calendar-theme-demo.js';
import { choice, slider, toggle } from '../../lib/calendar-demo.js';

export default createThemeExample({
  id: 'CALE-A19-F04',
  title: 'High contrast and forced colours',
  description: 'Black surfaces, thick borders and 7:1 text; system colours under forced colors.',
  expected: 'Events gain outlines. Under forced colors, states use system colours and categories use border styles and labels; per-event colours are ignored by design.',
  source: 'const calendar = new WarCalendar(host, { theme: \'high-contrast\', view: \'week\' });',
  api: [{ kind: 'CSS custom property', name: '--war-cal-hc-border-width', description: 'Border of events in high contrast.', type: 'length' }],
  options: { theme: 'high-contrast', view: 'week', paletteMap: {} },
  css: '[data-forced] [data-part="event"] { background: Canvas !important; color: CanvasText !important; border: 2px solid CanvasText !important; }',
  controls: ({ doc, calendar, scope }) => [
    choice(doc, 'Theme', ['high-contrast', 'light', 'dark'], 'high-contrast', (theme) => setDemoOptions(calendar, { theme })),
    toggle(doc, 'Emulate forced colors', false, (on) => scope.toggleAttribute('data-forced', on)),
    slider(doc, 'Border width', 1, 6, 2, (value) => scope.style.setProperty('--war-cal-hc-border-width', `${value}px`)),
  ],
});
