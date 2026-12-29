import { createTextField, createThemeExample, setDemoOptions } from '../../lib/calendar-theme-demo.js';
import { toggle } from '../../lib/calendar-demo.js';

export default createThemeExample({
  id: 'CALE-A19-F20',
  title: 'Tailwind preset',
  description: 'Tokens as Tailwind theme values and war-* state variants; the calendar has no Tailwind dependency.',
  expected: 'Utility classes added through classNames win without !important.',
  source: '// tailwind.config.ts\nimport { createCalendarTailwindPreset } from \'@warlockcode/warui-themes/calendar-tailwind\';\nexport default {\n  darkMode: \'class\',\n  presets: [createCalendarTailwindPreset({ accent: \'#7c3aed\' })],\n  // Classes built at run time are not found by the content scan: list them.\n  safelist: [\'war-selected:ring-2\', \'war-today:font-bold\'],\n};\n// Focus: \'focus-visible:outline focus-visible:outline-2\'. Forced colors: \'war-forced:border\'.',
  api: [{ kind: 'Method', name: 'createCalendarTailwindPreset', description: 'Colours war-cal-*, radius and spacing, and variants war-today, war-selected ... war-forced. Utilities beat the war.* layers without Preflight conflicts.', type: '(bridge?: Record<string, string>) => preset' }, { kind: 'Prop', name: 'classNames', description: 'Where the utilities go.', type: 'Record<part, string>' }],
  options: { unstyled: true, classNames: { event: 'tw-event' } },
  css: '/* What Tailwind generates for these utilities. */ .tw-event { border-radius: 0.5rem; background: #ede9fe; color: #3b0764; } .dark .tw-event { background: #3b0764; color: #ede9fe; }',
  controls: ({ doc, calendar, scope }) => {
    let classes = 'tw-event';
    return [
      toggle(doc, 'Bridge tokens', false, (on) => scope.style.setProperty('--war-cal-accent', on ? '#7c3aed' : '')),
      createTextField(doc, 'Event classes', classes, (value) => {
        classes = value;
        setDemoOptions(calendar, { classNames: { event: classes } });
      }),
      // The class strategy: the app's .dark class and the calendar theme change together.
      toggle(doc, 'Dark mode class', false, (on) => {
        scope.classList.toggle('dark', on);
        calendar.setTheme(on ? 'dark' : 'light');
      }),
    ];
  },
});
