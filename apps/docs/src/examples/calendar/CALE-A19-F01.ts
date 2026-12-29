import { createColorField, createThemeExample } from '../../lib/calendar-theme-demo.js';
import { action } from '../../lib/calendar-demo.js';
import { CALENDAR_TOKENS } from '@warlockcode/warui-themes';

export default createThemeExample({
  id: 'CALE-A19-F01',
  title: 'Design tokens',
  description: 'Every visual decision is a --war-cal-* custom property.',
  expected: 'A picker writes the token to the demo wrapper and the calendar repaints.',
  source: 'const calendar = new WarCalendar(host, { styling: \'layers\' });\nhost.style.setProperty(\'--war-cal-accent\', \'#8250df\');\nconsole.log(await calendar.getComputedTokens());',
  api: [{ kind: 'Method', name: 'getComputedTokens', description: 'Resolved value of every documented token. An invalid colour takes the default. Keep --war-cal-focus-ring-width at 2px or more.', type: '() => Promise<Record<string, string>>' }, { kind: 'CSS custom property', name: '--war-cal-*', description: 'Tokens are inherited, so the nearest ancestor wins, through shadow roots too.', type: 'accent, surface, fg, border ...' }],
  options: { styling: 'layers' },
  controls: ({ doc, scope }) => {
    const names = ['accent', 'surface', 'fg', 'border', 'body-bg', 'header-bg', 'today-bg', 'today-ring', 'selected-bg', 'weekend-bg', 'muted-fg', 'focus-ring'];
    const rule = doc.createElement('pre');
    const sync = (): void => {
      rule.textContent = `.calendar-host { ${scope.style.cssText} }`;
    };
    const fields = names.map((name) =>
      createColorField(doc, name, CALENDAR_TOKENS.find((token) => token.name === name)!.light, (value) => {
        scope.style.setProperty(`--war-cal-${name}`, value);
        sync();
      }),
    );
    const table = doc.createElement('table');
    table.createCaption().textContent = 'Token reference';
    for (const token of CALENDAR_TOKENS.filter((item) => item.category !== 'palette')) {
      const row = table.insertRow();
      for (const text of [`--war-cal-${token.name}`, token.light, token.category, token.targets]) row.insertCell().textContent = text;
    }
    const reset = action(doc, 'Reset to defaults', () => {
      scope.removeAttribute('style');
      sync();
    });
    return [...fields, reset, rule, table];
  },
});
