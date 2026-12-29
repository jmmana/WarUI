import { createTextField, createThemeExample, setDemoOptions } from '../../lib/calendar-theme-demo.js';
import { action, toggle } from '../../lib/calendar-demo.js';

export default createThemeExample({
  id: 'CALE-A19-F23',
  title: 'Cascade layers',
  description: 'Library CSS lives in war.reset, war.structure, war.theme and war.components, all with specificity zero.',
  expected: 'A one class rule of yours wins, unlayered or in a later layer.',
  source: 'const calendar = new WarCalendar(host, { styling: \'layers\' });\n// Layer order: @layer war.reset, war.structure, war.theme, war.components;\n// .my-event { background: hotpink } wins without !important.',
  api: [{ kind: 'Prop', name: 'styling', description: 'With layers, only the forced colors rules use !important. Without @layer support keep the default inline styling, which is the fallback.', type: '\'inline\' | \'layers\'' }],
  options: { styling: 'layers', classNames: {} },
  controls: ({ doc, calendar, scope }) => {
    const style = doc.createElement('style');
    const winner = doc.createElement('output');
    let rule = '.my-event { background: hotpink; }';
    let isLayered = false;
    const apply = (): void => {
      style.textContent = isLayered ? `@layer app { ${rule} }` : rule;
      const event = scope.querySelector('[data-part="event"]');
      if (event) winner.textContent = `Computed background: ${doc.defaultView!.getComputedStyle(event).backgroundColor}`;
    };
    setDemoOptions(calendar, { classNames: { event: 'my-event' } });
    return [
      style,
      createTextField(doc, 'Consumer rule', rule, (value) => {
        rule = value;
        apply();
      }),
      toggle(doc, 'Put the rule in its own layer', false, (on) => {
        isLayered = on;
        apply();
      }),
      action(doc, 'Show computed winner', apply),
      winner,
    ];
  },
});
