import type { Example } from '../../lib/examples.js';
import { mountColumnDemo } from './_demo/column-demo.js';

const source =
  "const c = mountColumnDemo(target);\nconst all = c.layout.all().map((x) => x.id);\nconst profiles: Record<string, string[]> = { desktop: all, tablet: ['id', 'name', 'company', 'email'], phone: ['name', 'balance'] };\nconst remembered = new Map<string, ReturnType<typeof c.layout.getState>>();\nlet current = 'desktop';\nconst fired = c.demo.output('Breakpoint', current, 'Profiles');\nc.demo.select('Breakpoint profile', Object.keys(profiles).map((p) => [p, p] as const), (name) => {\n  remembered.set(current, c.layout.getState());\n  current = name;\n  c.layout.applyState(remembered.get(name) ?? all.map((id) => ({ id, hidden: !profiles[name]!.includes(id) })));\n  fired.textContent = name;\n});";

export default {
  featureId: 'GRID-A08-F24',
  title: 'Breakpoint Column Profiles',
  description:
    'Developers can declare named breakpoints, each with its own column configuration: visible columns, widths, pinning and flex. Layouts can then be designed intentionally per form factor instead of only by elimination.',
  expectedBehavior:
    "Crossing a breakpoint applies that profile's partial column state and fires columnBreakpointChanged. If preservation is on, user changes made within a profile are remembered when the user returns to that profile.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'gridOptions.columnBreakpoints',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'breakpoint.name',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'breakpoint.maxWidth',
      description: 'Specified surface; shown here with the headless kit.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    const c = mountColumnDemo(target);
    const all = c.layout.all().map((x) => x.id);
    const profiles: Record<string, string[]> = {
      desktop: all,
      tablet: ['id', 'name', 'company', 'email'],
      phone: ['name', 'balance'],
    };
    const remembered = new Map<string, ReturnType<typeof c.layout.getState>>();
    let current = 'desktop';
    const fired = c.demo.output('Breakpoint', current, 'Profiles');
    c.demo.select(
      'Breakpoint profile',
      Object.keys(profiles).map((p) => [p, p] as const),
      (name) => {
        remembered.set(current, c.layout.getState());
        current = name;
        c.layout.applyState(
          remembered.get(name) ??
            all.map((id) => ({ id, hidden: !profiles[name]!.includes(id) })),
        );
        fired.textContent = name;
      },
    );
  },
} satisfies Example;
