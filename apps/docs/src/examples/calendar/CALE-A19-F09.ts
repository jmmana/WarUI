import { createColorField, createThemeExample, setDemoOptions } from '../../lib/calendar-theme-demo.js';
import { choice, sampleEvents } from '../../lib/calendar-demo.js';

export default createThemeExample({
  id: 'CALE-A19-F09',
  title: 'Category palette',
  description: 'Ten slots and a neutral one, per theme; events name theirs with colorKey.',
  expected: 'Colours follow the theme; an unknown key is neutral; the category is part of the accessible name.',
  source: 'const calendar = new WarCalendar(host, {\n  events: [{ title: \'Surgery\', start: \'2026-03-10T09:00\', colorKey: \'surgery\' }],\n  paletteMap: { surgery: 3 },\n});',
  api: [{ kind: 'Prop', name: 'paletteMap', description: 'colorKey to slot 1 to 10; a numeric colorKey needs no entry. Other keys use the neutral slot.', type: 'Record<string, number>' }, { kind: 'CSS custom property', name: '--war-cal-palette-{n}-bg / fg / border', description: 'Colours of slot n. With only bg set, fg is chosen for contrast.', type: 'color' }],
  options: { view: 'week', styling: 'layers', paletteMap: {} },
  events: () => sampleEvents().map((event, i) => ({ ...event, colorKey: (i % 8) + 1 })),
  controls: ({ doc, calendar, scope }) => {
    const presets: Record<string, string[]> = { default: [], pastel: ['#cde4ff', '#d3f4d9', '#fff1b8'], vivid: ['#0041a8', '#006b2b', '#7a4d00'] };
    return [
      choice(doc, 'Theme', ['light', 'dark', 'high-contrast'], 'light', (theme) => calendar.setTheme(theme)),
      choice(doc, 'Palette preset', Object.keys(presets), 'default', (name) => {
        for (const slot of [1, 2, 3]) scope.style.setProperty(`--war-cal-palette-${slot}-bg`, presets[name]![slot - 1] ?? '');
      }),
      createColorField(doc, 'Slot 1 background', '#ddf4ff', (value) => {
        scope.style.setProperty('--war-cal-palette-1-bg', value);
        setDemoOptions(calendar, { paletteMap: {} });
      }),
    ];
  },
});
