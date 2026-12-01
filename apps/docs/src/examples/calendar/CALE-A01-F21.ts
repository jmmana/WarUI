import type { Example } from '../../lib/examples.js';
import { WarCalendar, WarCalendarLifecycle } from '@warlockcode/warui';
import { action, eventLog, range, toggle } from '../../lib/calendar-demo.js';

const source = `import { WarCalendar, WarCalendarLifecycle } from '@warlockcode/warui';

const lifecycle = new WarCalendarLifecycle(new WarCalendar(host), {
  autoResize: false,
});
lifecycle.on('resize', (detail) => console.log(detail));
lifecycle.mount();

sidebar.addEventListener('transitionend', () => {
  const { width, height, breakpoint } = lifecycle.updateSize();
});`;

export default {
  featureId: 'CALE-A01-F21',
  title: 'Resize observation and manual updateSize',
  description:
    'The calendar observes its container, or you call updateSize() once when an animation ends.',
  expectedBehavior:
    'With autoResize on, the calendar follows the sidebar animation according to the debounce. With it off, the calendar stays stale until Manual updateSize is clicked. The counter shows how many layout passes ran.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'autoResize',
      description:
        'Default true. false creates no ResizeObserver. Without ResizeObserver a window resize listener is used instead (it cannot see container-only changes).',
      type: 'boolean',
    },
    {
      kind: 'Option',
      name: 'resizeDebounce',
      description:
        'Milliseconds the container size must be stable before a layout pass runs (default 0 = next frame). Layout never runs inside the observer callback.',
      type: 'number',
    },
    {
      kind: 'Method',
      name: 'updateSize',
      description:
        'Performs at most one synchronous layout pass and returns the new size. Before mount it returns the hint size and performs no pass.',
      type: '() => { width: number; height: number; breakpoint?: string }',
    },
    {
      kind: 'Event',
      name: 'resize',
      description:
        'Fires when the size or breakpoint changed. Detail: previous and next width and height, previous and next breakpoint.',
      type: '(detail: { previousWidth: number; previousHeight: number; previousBreakpoint?: string; width: number; height: number; breakpoint?: string }) => void',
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
    let autoResize = true;
    let debounce = 100;
    let open = true;
    let lifecycle: WarCalendarLifecycle | undefined;

    const stage = doc.createElement('div');
    stage.style.cssText = 'display:flex;block-size:320px;border:1px solid currentColor';
    const sidebar = doc.createElement('div');
    sidebar.textContent = 'Sidebar';
    sidebar.style.cssText = 'width:12rem;overflow:hidden;transition:width 300ms;flex:none';
    const host = doc.createElement('div');
    host.style.cssText = 'flex:1;min-inline-size:0';
    stage.append(sidebar, host);

    const counter = doc.createElement('p');
    counter.setAttribute('role', 'status');
    const log = eventLog(doc);

    const show = () => {
      const size = lifecycle?.size;
      counter.textContent = `Layout passes: ${lifecycle?.layoutPasses ?? 0} · size ${Math.round(size?.width ?? 0)}×${Math.round(size?.height ?? 0)} · breakpoint ${size?.breakpoint ?? 'none'}`;
    };

    const rebuild = () => {
      lifecycle?.destroy();
      lifecycle = new WarCalendarLifecycle(new WarCalendar(host), {
        autoResize,
        resizeDebounce: debounce,
      });
      lifecycle.on('resize', (detail) => {
        log.write(
          `resize: ${Math.round(detail.previousWidth)}×${Math.round(detail.previousHeight)} → ${Math.round(detail.width)}×${Math.round(detail.height)} (${detail.breakpoint ?? 'none'})`,
        );
        show();
      });
      lifecycle.mount();
      show();
    };

    target.append(
      action(doc, 'Toggle sidebar', () => {
        open = !open;
        sidebar.style.width = open ? '12rem' : '0';
      }),
      toggle(doc, 'autoResize', true, (checked) => {
        autoResize = checked;
        rebuild();
      }),
      range(doc, 'resizeDebounce (ms)', 0, 500, 100, (value) => {
        debounce = value;
        rebuild();
      }),
      action(doc, 'Manual updateSize', () => {
        const size = lifecycle?.updateSize();
        log.write(
          `updateSize → ${Math.round(size?.width ?? 0)}×${Math.round(size?.height ?? 0)}`,
        );
        show();
      }),
      stage,
      counter,
      log.element,
    );
    rebuild();
  },
} satisfies Example;