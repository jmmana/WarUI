import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, eventLog, numberField, readout, resizableBox } from '../../lib/calendar-demo.js';

const source = `import { WarCalendar } from '@warlockcode/warui';

const calendar = new WarCalendar(host, { sizing: 'fill', breakpoints: { xs: 0, sm: 480, md: 768 } });
calendar.on('breakpointchange', ({ from, to }) => console.log(from, to));
calendar.mount();
console.log(calendar.activeBreakpoint);`;

export default {
  featureId: "CALE-A01-F09",
  title: "Responsive breakpoint definitions",
  description:
    "Name width breakpoints that the calendar evaluates against its own width and exposes as an attribute, a class and an event.",
  expectedBehavior:
    "Resizing across a threshold updates the badge, the data-breakpoint attribute and the event log once per crossing. Editing the table re-evaluates immediately.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Property",
      name: "breakpoints",
      description:
        "Name to min width (min-width semantics, largest match wins). Unsorted input is normalized; duplicate names throw; an empty map yields one implicit default breakpoint.",
      type: "Record<string, number> | { name: string; min: number }[]",
    },
    {
      kind: "Property",
      name: "activeBreakpoint",
      description:
        "Read-only name of the active breakpoint. The root also carries data-breakpoint and the class war-calendar--bp-<name>.",
      type: "string | null",
    },
    {
      kind: "Event",
      name: "breakpointchange",
      description:
        "Fires only on an actual change.",
      type: "{ from: string | null; to: string }",
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript module for Blazor interop\n' + source,
  },
  render(target) {
    const doc = target.ownerDocument;
    const defaults = { xs: 0, sm: 480, md: 768, lg: 1024, xl: 1280 };
    const box = resizableBox(doc, 700, 380);
    const host = doc.createElement('div');
    host.style.cssText = 'block-size:100%';
    box.append(host);
    const calendar = new WarCalendar(host, { sizing: 'fill' });
    const badge = readout(doc, 'Active breakpoint');
    badge.element.style.fontSize = '1.5rem';
    const log = eventLog(doc);
    const refresh = () => badge.set(`${calendar.activeBreakpoint ?? ''} (data-breakpoint="${host.querySelector<HTMLElement>('.war-calendar')?.dataset.breakpoint ?? ''}")`);
    calendar.on('breakpointchange', ({ from, to }) => {
      log.write(`breakpointchange: ${from} -> ${to}`);
      refresh();
    });
    calendar.mount();
    refresh();
    let table: Record<string, number> = { ...defaults };
    const editor = doc.createElement('div');
    const apply = () => {
      calendar.setOptions({ breakpoints: { ...table } });
      calendar.flush();
      refresh();
    };
    const build = () => {
      editor.replaceChildren();
      for (const name of Object.keys(defaults)) {
        editor.append(
          numberField(doc, name, table[name] ?? 0, (v) => {
            table = { ...table, [name]: v ?? 0 };
            apply();
          }),
          ' ',
        );
      }
      editor.append(
        action(doc, 'Reset to defaults', () => {
          table = { ...defaults };
          build();
          apply();
        }),
      );
    };
    build();
    target.append(badge.element, editor, box, log.element);
  },
} satisfies Example;
