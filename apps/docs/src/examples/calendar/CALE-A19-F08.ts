import { createThemeExample } from '../../lib/calendar-theme-demo.js';
import { choice, slider } from '../../lib/calendar-demo.js';

export default createThemeExample({
  id: 'CALE-A19-F08',
  title: 'Shape, spacing and elevation',
  description: 'Radius, spacing, border width and shadow tokens.',
  expected: 'Chips, cells and popovers follow the tokens; without shadow a border still separates the popover.',
  source: 'host.style.setProperty(\'--war-cal-radius-chip\', \'0\');\nhost.style.setProperty(\'--war-cal-elevation-popover\', \'none\');',
  api: [{ kind: 'CSS custom property', name: '--war-cal-radius-chip / -popover / -button', description: 'Radius of each kind of part.', type: 'length' }, { kind: 'CSS custom property', name: '--war-cal-elevation-popover', description: 'Shadow of popovers; their border stays.', type: 'box-shadow' }],
  options: { styling: 'layers', maxEventsPerDay: 1 },
  controls: ({ doc, scope }) => {
    const set = (name: string, value: string): void => scope.style.setProperty(`--war-cal-${name}`, value);
    return [
      slider(doc, 'Radius', 0, 20, 4, (value) => ['radius-chip', 'radius-popover', 'radius-button'].forEach((name) => set(name, `${value}px`))),
      slider(doc, 'Spacing', 1, 4, 1, (value) => ['space-xs', 'space-sm', 'space-md'].forEach((name, i) => set(name, `${value * (i + 1) * 0.25}rem`))),
      slider(doc, 'Border width', 0, 4, 1, (value) => set('border-width', `${value}px`)),
      choice(doc, 'Elevation', ['default', 'none', 'high'], 'default', (value) =>
        set('elevation-popover', value === 'none' ? 'none' : value === 'high' ? '0 12px 32px rgb(0 0 0 / 0.5)' : ''),
      ),
    ];
  },
});
