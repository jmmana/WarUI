import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, eventLog, readout, slider, toggle } from '../../lib/calendar-demo.js';

const source = `import { WarCalendar } from '@warlockcode/warui';

const calendar = new WarCalendar(host, { sizing: 'fill', autoResize: true, resizeDebounce: 100 });
calendar.on('resize', (e) => console.log(e.previousWidth, e.width));
calendar.mount();
calendar.updateSize();`;

export default {
  featureId: "CALE-A01-F21",
  title: "Resize observation and manual updateSize",
  description:
    "Follow container size changes automatically with an optional debounce, or measure on demand.",
  expectedBehavior:
    "With autoResize on the calendar follows the sidebar animation according to the debounce. With it off the calendar stays stale until updateSize is clicked. The counter shows the layout passes.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Property",
      name: "autoResize",
      description:
        "Observes the container (ResizeObserver, or the window resize event when unavailable).",
      type: "boolean",
    },
    {
      kind: "Property",
      name: "resizeDebounce",
      description:
        "Layout waits until the size has been stable for this many ms; 0 means once per frame.",
      type: "number",
    },
    {
      kind: "Method",
      name: "updateSize",
      description:
        "Measures now; ignored before mount.",
      type: "() => void",
    },
    {
      kind: "Event",
      name: "resize",
      description:
        "Previous and next size plus the active breakpoint.",
      type: "{ width; height; previousWidth; previousHeight; breakpoint }",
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
    const row = doc.createElement('div');
    row.style.cssText = 'display:flex;block-size:320px;border:1px solid currentColor';
    const side = doc.createElement('div');
    side.style.cssText = 'flex:none;inline-size:200px;overflow:hidden;transition:inline-size 600ms';
    side.textContent = 'Sidebar';
    const pane = doc.createElement('div');
    pane.style.cssText = 'flex:1 1 0;min-inline-size:0';
    row.append(side, pane);
    const calendar = new WarCalendar(pane, { sizing: 'fill', autoResize: true });
    const log = eventLog(doc);
    const passes = readout(doc, 'Layout passes');
    const show = () => passes.set(String(calendar.layoutPasses));
    calendar.on('resize', (e) => {
      log.write(`resize: ${Math.round(e.previousWidth)} -> ${Math.round(e.width)} (${e.breakpoint})`);
      show();
    });
    calendar.mount();
    show();
    let open = true;
    target.append(
      action(doc, 'Toggle sidebar', () => {
        open = !open;
        side.style.inlineSize = open ? '200px' : '0px';
      }),
      toggle(doc, 'autoResize', true, (checked) => {
        calendar.setOptions({ autoResize: checked });
        calendar.flush();
      }),
      slider(doc, 'resizeDebounce (ms)', 0, 500, 0, (v) => calendar.setOptions({ resizeDebounce: v }), 25),
      action(doc, 'Manual updateSize', () => {
        calendar.updateSize();
        show();
      }),
      passes.element,
      row,
      log.element,
    );
  },
} satisfies Example;
