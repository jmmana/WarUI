import type { Example } from '../../lib/examples.js';
import { WarSizedCalendar } from '../../../../../packages/components/src/calendar/war-calendar-sizing.js';
import { eventLog, range, toggle } from '../../lib/calendar-demo.js';

const source = `import { WarSizedCalendar } from '@warlockcode/warui';

// The parent needs a definite height (explicit, or a stretched flex/grid item).
const calendar = new WarSizedCalendar(pane, { sizing: 'fill' });
calendar.on('resize', ({ width, height }) => console.log(width, height));
calendar.mount();
calendar.updateSize(); // measure now, without waiting for the next frame`;

export default {
  featureId: 'CALE-A01-F06',
  title: 'Fill-parent sizing mode',
  description:
    'The calendar stretches to its parent content box and tracks parent size changes automatically.',
  expectedBehavior:
    'Dragging the splitter (or using its arrow keys) resizes the calendar to match the right pane. Increasing the parent padding shrinks the calendar to the content box of the parent. The log shows throttled resize entries, at most one per animation frame. A parent with zero height at mount time logs a development-mode warning.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "sizing: 'fill'",
      description:
        'The root is 100% of the parent content box with min sizes of 0, and works in a block parent with explicit height or as a flex or grid item. A parent with height:auto is a circular dependency: give it an explicit height or make it a flex or grid item. Resizing does not move focus or reset scroll.',
      type: "'fixed' | 'auto' | 'fill'",
    },
    {
      kind: 'Method',
      name: 'updateSize',
      description: 'Measures the root immediately and emits resize if the size changed.',
      type: '() => void',
    },
    {
      kind: 'Event',
      name: 'resize',
      description:
        'Fires when the measured root size changes, at most once per animation frame.',
      type: '{ width: number; height: number }',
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
    const wrap = doc.createElement('div');
    wrap.style.cssText =
      'display:flex;block-size:360px;border:1px solid currentColor';
    const left = doc.createElement('div');
    left.style.cssText = 'flex:0 0 40%;overflow:auto;padding:0.5rem';
    left.textContent = 'Left pane';
    const handle = doc.createElement('div');
    handle.setAttribute('role', 'separator');
    handle.setAttribute('aria-orientation', 'vertical');
    handle.setAttribute('aria-label', 'Resize panes');
    handle.setAttribute('aria-valuemin', '10');
    handle.setAttribute('aria-valuemax', '90');
    handle.setAttribute('aria-valuenow', '40');
    handle.tabIndex = 0;
    handle.style.cssText = 'flex:0 0 6px;cursor:col-resize;background:currentColor;opacity:0.4';
    const pane = doc.createElement('div');
    pane.style.cssText = 'flex:1 1 0;min-inline-size:0;box-sizing:border-box;display:block';
    wrap.append(left, handle, pane);

    const setPane = (percent: number) => {
      const value = Math.min(90, Math.max(10, percent));
      left.style.flexBasis = `${value}%`;
      handle.setAttribute('aria-valuenow', String(Math.round(value)));
    };
    let dragging = false;
    handle.addEventListener('pointerdown', (event) => {
      dragging = true;
      handle.setPointerCapture(event.pointerId);
    });
    handle.addEventListener('pointermove', (event) => {
      if (!dragging) return;
      const box = wrap.getBoundingClientRect();
      setPane(((event.clientX - box.left) / box.width) * 100);
    });
    handle.addEventListener('pointerup', () => {
      dragging = false;
    });
    handle.addEventListener('keydown', (event) => {
      const current = Number(handle.getAttribute('aria-valuenow'));
      if (event.key === 'ArrowLeft') setPane(current - 5);
      else if (event.key === 'ArrowRight') setPane(current + 5);
      else return;
      event.preventDefault();
    });

    const calendar = new WarSizedCalendar(pane, { sizing: 'fill' });
    const log = eventLog(doc);
    calendar.on('resize', ({ width, height }) =>
      log.write(`resize: ${Math.round(width)} x ${Math.round(height)}`),
    );
    calendar.mount();

    target.append(
      range(doc, 'Parent padding (px)', 0, 48, 0, (value) => {
        pane.style.padding = `${value}px`;
      }),
      toggle(doc, 'Parent display: flex (unchecked: block)', false, (checked) => {
        pane.style.display = checked ? 'flex' : 'block';
      }),
      wrap,
      log.element,
    );
  },
} satisfies Example;