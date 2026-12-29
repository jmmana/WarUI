import { CALENDAR_TOKENS } from '@warlockcode/warui-themes';
import { action, choice } from '../../lib/calendar-demo.js';
import { createThemeExample, setDemoOptions, type ThemeDemoContext } from '../../lib/calendar-theme-demo.js';
import { formatBuilderHash, formatBuilderTheme, parseBuilderHash, parseBuilderTheme, type BuilderTheme } from '../../lib/calendar-theme-export.js';

type Format = 'css' | 'json' | 'js';

function renderEditors(doc: Document, theme: () => BuilderTheme, change: (name: string, value: string) => void): HTMLElement[] {
  const categories = [...new Set(CALENDAR_TOKENS.map((token) => token.category))];
  return categories.map((category) => {
    const group = doc.createElement('details');
    group.append(Object.assign(doc.createElement('summary'), { textContent: category }));
    for (const token of CALENDAR_TOKENS.filter((item) => item.category === category)) {
      const input = doc.createElement('input');
      input.name = token.name;
      input.value = theme().tokens[token.name] ?? '';
      input.placeholder = token.light;
      input.addEventListener('change', () => change(token.name, input.value));
      const label = doc.createElement('label');
      label.append(`--war-cal-${token.name} `, input);
      group.append(label);
    }
    return group;
  });
}

function renderBuilder({ doc, calendar, scope }: ThemeDemoContext): Node[] {
  let theme = parseBuilderHash(doc.defaultView?.location.hash ?? '');
  let format: Format = 'css';
  const output = doc.createElement('textarea');
  output.setAttribute('aria-label', 'Exported theme (paste a JSON export to import it)');
  output.rows = 8;
  const link = doc.createElement('input');
  link.readOnly = true;
  link.setAttribute('aria-label', 'Shareable URL');
  const apply = (): void => {
    scope.removeAttribute('style');
    for (const [name, value] of Object.entries(theme.tokens)) scope.style.setProperty(`--war-cal-${name}`, value);
    calendar.setTheme(theme.base);
    output.value = formatBuilderTheme(theme, format);
    link.value = `${doc.defaultView?.location.href.split('#')[0] ?? ''}${formatBuilderHash(theme)}`;
  };
  const setToken = (name: string, value: string): void => {
    const tokens: Record<string, string> = { ...theme.tokens, [name]: value };
    if (!value) delete tokens[name];
    theme = parseBuilderTheme(JSON.stringify({ base: theme.base, tokens }));
    apply();
  };
  const seed = doc.createElement('input');
  seed.type = 'color';
  seed.setAttribute('aria-label', 'Brand colour');
  seed.addEventListener('input', () => ['accent', 'focus-ring', 'today-ring'].forEach((name) => setToken(name, seed.value)));
  apply();
  return [
    choice(doc, 'Base theme', ['light', 'dark', 'high-contrast'], theme.base, (base) => {
      theme = { ...theme, base: base as BuilderTheme['base'] };
      apply();
    }),
    seed,
    ...renderEditors(doc, () => theme, setToken),
    choice(doc, 'Preview view', ['month', 'week', 'day', 'agenda'], 'month', (view) => setDemoOptions(calendar, { view: view as 'month' })),
    choice(doc, 'Preview density', ['compact', 'standard', 'comfortable'], 'standard', (density) => setDemoOptions(calendar, { density: density as 'compact' })),
    choice(doc, 'Export format', ['css', 'json', 'js'], format, (value) => {
      format = value as Format;
      apply();
    }),
    output,
    link,
    action(doc, 'Import', () => {
      theme = parseBuilderTheme(output.value);
      apply();
    }),
    action(doc, 'Copy', () => void doc.defaultView?.navigator.clipboard?.writeText(output.value)),
    action(doc, 'Download', () => {
      const anchor = doc.createElement('a');
      anchor.href = `data:text/plain;charset=utf-8,${encodeURIComponent(output.value)}`;
      anchor.download = `war-calendar-theme.${format}`;
      anchor.click();
    }),
  ];
}

export default createThemeExample({
  id: 'CALE-A19-F26',
  title: 'Theme builder',
  description: 'Start from a built-in theme, edit every token and export CSS, JSON or a registration snippet. It runs in the browser only.',
  expected: 'Edits show at once; the URL restores the theme; nothing is sent anywhere.',
  source: "// Apply an exported theme:\nconst calendar = new WarCalendar(host, { styling: 'layers', theme: 'light' });\n// then load the exported war-calendar-theme.css",
  api: [{ kind: 'Method', name: 'createCalendarTheme', description: 'The JS export registers the theme with it.', type: '(name, tokens) => boolean' }],
  options: { styling: 'layers' },
  controls: renderBuilder,
});
