import { createTextField, createThemeExample, setDemoOptions } from '../../lib/calendar-theme-demo.js';
import { choice, toggle } from '../../lib/calendar-demo.js';

export default createThemeExample({
  id: 'CALE-A19-F10',
  title: 'Parts and classNames',
  description: 'Every part has a data-part attribute, a ::part() name and can take your classes.',
  expected: 'The chosen part gets the appended class; highlighting outlines the parts with their names.',
  source: 'const calendar = new WarCalendar(host, {\n  classNames: { headerCell: (state) => (state.states.includes(\'weekend\') ? \'my-weekend-head\' : null) },\n});',
  api: [{ kind: 'Prop', name: 'classNames', description: 'A string or a function of the part state, per part. Classes are added, never replaced. ARIA attributes are not touched.', type: 'Record<part, string | ((state) => string)>' }, { kind: 'Prop', name: 'data-part', description: 'root, header, toolbar, body, footer, title, button, grid, header-cell, day-cell, day-number, week-number, time-gutter, slot, all-day, event, event-title, event-time, more-link, popover, editor, now-indicator, empty-state, resize-handle, ghost. Semver covers the names.', type: 'data-part' }],
  options: { classNames: {} },
  css: '[data-highlight] [data-part] { outline: 1px dashed #c2410c; } [data-highlight] [data-part]:hover::before { content: attr(data-part); font: 10px monospace; } .demo-mark { box-shadow: inset 0 0 0 3px #d946ef; }',
  controls: ({ doc, calendar, scope }) => {
    let part = 'day-cell';
    let name = 'demo-mark';
    const apply = (): void => setDemoOptions(calendar, { classNames: { [part]: name } });
    return [
      toggle(doc, 'Highlight parts', false, (on) => scope.toggleAttribute('data-highlight', on)),
      choice(doc, 'Part', ['day-cell', 'header-cell', 'event', 'title', 'button', 'day-number'], part, (value) => {
        part = value;
        apply();
      }),
      createTextField(doc, 'Class to append', name, (value) => {
        name = value;
        apply();
      }),
    ];
  },
});
