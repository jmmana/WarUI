import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, resizableBox, toggle } from '../../lib/calendar-demo.js';

const source = `import { WarCalendar } from '@warlockcode/warui';

const calendar = new WarCalendar(host, {
  sizing: 'fill',
  footerContent: 'Footer',
  responsive: { xs: { showFooter: false }, md: { showFooter: true } },
});
calendar.on('optionsresolved', ({ options }) => console.log(options.showFooter));
calendar.mount();
calendar.setOptions({ label: 'Always this' }, { pinned: true });`;

export default {
  featureId: "CALE-A01-F10",
  title: "Per-breakpoint option overrides",
  description:
    "Override any layout option per breakpoint with a declarative map instead of resize listeners.",
  expectedBehavior:
    "Crossing a breakpoint applies the mapped overrides and updates the resolved options panel. Leaving a breakpoint reverts to the base options. Pinned runtime options outrank overrides.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Property",
      name: "responsive",
      description:
        "Map of breakpoint name to option overrides. Precedence: defaults, base options, breakpoint overrides, then options set with pinned: true. Unknown keys warn and are ignored; nested plain objects are deep-merged.",
      type: "Record<string, Record<string, unknown>>",
    },
    {
      kind: "Property",
      name: "resolvedOptions",
      description:
        "Read-only snapshot of the options after all layers are merged.",
      type: "ResolvedWarCalendarOptions",
    },
    {
      kind: "Event",
      name: "optionsresolved",
      description:
        "Fires when a breakpoint change alters the resolved options, applied in a single layout pass.",
      type: "{ breakpoint: string | null; options: ResolvedWarCalendarOptions }",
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
    const box = resizableBox(doc, 700, 380);
    const host = doc.createElement('div');
    host.style.cssText = 'block-size:100%';
    box.append(host);
    const calendar = new WarCalendar(host, {
      sizing: 'fill',
      footerContent: 'Footer content',
      responsive: { xs: { showFooter: false, toolbarContent: 'Compact' }, sm: { showFooter: false }, md: { showFooter: true } },
    });
    const panel = doc.createElement('pre');
    panel.setAttribute('aria-label', 'Resolved options');
    panel.hidden = true;
    const show = () => {
      const { showFooter, showToolbar, toolbarContent, label } = calendar.resolvedOptions;
      panel.textContent = JSON.stringify({ breakpoint: calendar.activeBreakpoint, showFooter, showToolbar, toolbarContent, label }, null, 2);
    };
    calendar.on('optionsresolved', show);
    calendar.mount();
    show();
    const editor = doc.createElement('textarea');
    editor.rows = 6;
    editor.setAttribute('aria-label', 'Responsive map (JSON)');
    editor.value = JSON.stringify({ xs: { showFooter: false, toolbarContent: 'Compact' }, sm: { showFooter: false }, md: { showFooter: true } }, null, 2);
    target.append(
      editor,
      action(doc, 'Apply responsive map', () => {
        try {
          calendar.setOptions({ responsive: JSON.parse(editor.value) });
          calendar.updateSize();
          show();
        } catch (error) {
          panel.textContent = String(error);
        }
      }),
      toggle(doc, 'Pin label (outranks overrides)', false, (checked) => {
        calendar.setOptions({ label: checked ? 'Pinned label' : 'Calendar' }, { pinned: checked });
        calendar.flush();
        show();
      }),
      toggle(doc, 'Show resolved options', false, (checked) => (panel.hidden = !checked)),
      box,
      panel,
    );
  },
} satisfies Example;
