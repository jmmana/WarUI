import { createThemeExample, setDemoOptions } from '../../lib/calendar-theme-demo.js';
import { toggle } from '../../lib/calendar-demo.js';

export default createThemeExample({
  id: 'CALE-A19-F18',
  title: 'Unstyled mode',
  description: 'Full DOM, behaviour, ARIA and parts with no visual CSS.',
  expected: 'You are now responsible for focus indicators and contrast: give :focus-visible an outline, keep text at 4.5:1 and state borders at 3:1.',
  source: 'const calendar = new WarCalendar(host, { unstyled: true }); // { layout: false } drops positioning too',
  api: [{ kind: 'Prop', name: 'unstyled', description: 'Removes colours, fonts, radii and shadows. war-calendar-structure.css holds the layout rules. Without layout, place .war-calendar__events children absolutely yourself.', type: 'boolean | { layout: boolean }' }],
  options: { view: 'week', unstyled: true },
  css: '[data-skin] [data-part="event"] { background: #111; color: #fafafa; border-radius: 999px; } [data-skin] [data-part="header-cell"] { border-block-end: 3px double; } [data-skin] :focus-visible { outline: 3px solid #d946ef; }',
  controls: ({ doc, calendar, scope }) => {
    let isUnstyled = true;
    let hasLayout = true;
    const apply = (): void => setDemoOptions(calendar, { unstyled: isUnstyled ? { layout: hasLayout } : false });
    return [
      toggle(doc, 'Unstyled', isUnstyled, (on) => {
        isUnstyled = on;
        apply();
      }),
      toggle(doc, 'Keep layout CSS', hasLayout, (on) => {
        hasLayout = on;
        apply();
      }),
      toggle(doc, 'Custom skin', false, (on) => scope.toggleAttribute('data-skin', on)),
    ];
  },
});
