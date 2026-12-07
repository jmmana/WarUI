import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { eventLog, slider, toggle } from '../../lib/calendar-demo.js';

const source = `import { WarCalendar } from '@warlockcode/warui';

const calendar = new WarCalendar(pane, { sizing: 'fill' });
calendar.on('resize', ({ width, height }) => console.log(width, height));
calendar.mount();`;

export default {
  featureId: "CALE-A01-F06",
  title: "Fill-parent sizing mode",
  description:
    "The calendar fills its parent content box and follows parent size changes, at most once per frame.",
  expectedBehavior:
    "Dragging the splitter resizes the calendar to match the pane. More parent padding shrinks the calendar to the content box. The resize log shows throttled updates.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Property",
      name: "sizing",
      description:
        "Set to 'fill' to stretch to the parent's content box.",
      type: "'fixed' | 'auto' | 'fill' | 'aspect'",
    },
    {
      kind: "Event",
      name: "resize",
      description:
        "Fires after the size changes; layout work is limited to one pass per animation frame.",
      type: "{ width: number; height: number }",
    },
    {
      kind: "Method",
      name: "updateSize",
      description:
        "Re-measures the calendar manually.",
      type: "() => void",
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
    const split = doc.createElement('div');
    split.style.cssText = 'display:flex;block-size:360px;border:1px solid currentColor';
    const left = doc.createElement('div');
    left.style.cssText = 'flex:none;inline-size:160px;overflow:hidden;padding:0.5rem';
    left.textContent = 'Left pane';
    const pane = doc.createElement('div');
    pane.style.cssText = 'flex:1 1 0;min-inline-size:0;min-block-size:0;box-sizing:border-box';
    split.append(left, pane);
    const calendar = new WarCalendar(pane, { sizing: 'fill' });
    const log = eventLog(doc);
    calendar.on('resize', ({ width, height }) => log.write(`resize: ${width} x ${height}`));
    calendar.mount();
    target.append(
      slider(doc, 'splitter', 80, 400, 160, (v) => (left.style.inlineSize = `${v}px`)),
      slider(doc, 'parent padding', 0, 48, 0, (v) => (pane.style.padding = `${v}px`)),
      toggle(doc, 'parent is display: flex', false, (checked) => {
        pane.style.display = checked ? 'flex' : 'block';
      }),
      split,
      log.element,
    );
  },
} satisfies Example;
