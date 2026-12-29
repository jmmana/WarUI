import { createTextField, createThemeExample, setDemoOptions } from '../../lib/calendar-theme-demo.js';
import { choice } from '../../lib/calendar-demo.js';

export default createThemeExample({
  id: 'CALE-A19-F13',
  title: 'Per-view styles',
  description: 'Tokens, a class and a style per view.',
  expected: 'Overrides apply only while their view is active. Order: library defaults, theme, density, view, event.',
  source: 'const calendar = new WarCalendar(host, {\n  viewStyles: { agenda: { tokens: { \'font-size-base\': \'1.125rem\' } }, week: { tokens: { \'slot-height\': \'40px\' } } },\n});',
  api: [{ kind: 'Prop', name: 'viewStyles', description: 'Keys are view names, custom views included. Keep targets of 24px and AA contrast in your overrides.', type: 'Record<view, { tokens?, class?, style? }>' }],
  options: { styling: 'layers', viewStyles: { agenda: { tokens: { 'font-size-base': '1.125rem' } }, week: { tokens: { 'slot-height': '40px' } } } },
  controls: ({ doc, calendar }) => {
    const styles: Record<string, { tokens: Record<string, string> }> = { agenda: { tokens: { 'font-size-base': '1.125rem' } }, week: { tokens: { 'slot-height': '40px' } } };
    let target = 'month';
    let token = 'body-bg';
    return [
      choice(doc, 'View', ['month', 'week', 'day', 'agenda'], 'month', (view) => setDemoOptions(calendar, { view: view as 'month' })),
      choice(doc, 'Edit view', ['month', 'week', 'day', 'agenda'], target, (value) => (target = value)),
      choice(doc, 'Token', ['body-bg', 'font-size-base', 'slot-height'], token, (value) => (token = value)),
      createTextField(doc, 'Value', '', (value) => {
        styles[target] = { tokens: { ...styles[target]?.tokens, [token]: value } };
        setDemoOptions(calendar, { viewStyles: { ...styles } });
      }),
    ];
  },
});
