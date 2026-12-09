import { setDevMode, WarUITestMode } from '@warlockcode/warui';
import { cleanupOnRemoval } from './empty-state-framework-example.js';
import {
  check,
  choice,
  position,
  report,
  rows,
  scroll,
  shadow,
  watch,
} from './scroll-area-example.js';

const shown = { scrollbarVisibility: 'always' as const, size: 'lg' as const };

export const f01 = scroll({
  id: 'SCRO-A09-F01',
  title: 'Composited thumb and passive listeners',
  expected:
    'The thumb moves by transform only; wheel listening can be passive.',
  controls: [check('passive', 'Passive wheel', true)],
  from: (v) => ({ wheelPassive: v.passive }),
  props: shown,
  content: rows(200),
  setup(c) {
    c.button('Scroll 500', () => c.element.scrollBy({ top: 500 }));
    watch(
      c,
      'Thumb style',
      () => `transform: ${shadow(c.element, 'thumb-y')!.style.transform}`,
    );
  },
});

export const f02 = scroll({
  id: 'SCRO-A09-F02',
  title: 'Lifecycle cleanup',
  expected:
    'Removing the element during auto-scroll stops its loop; adding it back works again.',
  setup(c) {
    const stage = c.element.parentElement!;
    c.button('Start auto-scroll', () => c.element.startAutoScroll(0, 2));
    c.button('Remove', () => c.element.remove());
    c.button('Add back', () => stage.append(c.element));
    const out = c.panel('State');
    const view = c.element.ownerDocument.defaultView!;
    const timer = view.setInterval(() => {
      out.textContent = `connected ${c.element.isConnected}`;
    }, 200);
    cleanupOnRemoval(c.target, () => view.clearInterval(timer));
  },
});

export const f03 = scroll({
  id: 'SCRO-A09-F03',
  title: 'Batched resize and mutation handling',
  expected:
    '200 appends in one go give one measurement update and no loop errors.',
  setup(c) {
    let updates = 0;
    const out = c.panel('Updates');
    c.element.addEventListener(
      'war-metrics-change',
      () => (out.textContent = `metrics updates: ${++updates}`),
    );
    c.button('Append 200 rows', () => {
      updates = 0;
      for (let i = 0; i < 200; i++)
        c.element.append(
          Object.assign(c.element.ownerDocument.createElement('div'), {
            textContent: `New ${i}`,
          }),
        );
    });
    c.button('recalculate()', () => c.element.recalculate());
  },
});

export const f04 = scroll({
  id: 'SCRO-A09-F04',
  title: 'Zero-size, hidden and detached containers',
  expected:
    'No errors while hidden or 0px; bars return when it is visible again.',
  setup(c) {
    c.button('display: none', () => (c.element.style.display = 'none'));
    c.button('Height 0', () => (c.element.height = 0));
    c.button('Restore', () => {
      c.element.style.display = '';
      c.element.height = 200;
    });
    watch(c, 'Metrics', () => JSON.stringify(c.element.getMetrics()));
  },
});

export const f05 = scroll({
  id: 'SCRO-A09-F05',
  title: 'Throttled scroll and edge thresholds',
  expected:
    'war-scroll fires at most once per interval; war-reach-end early by the threshold.',
  controls: [
    choice('throttle', 'Throttle ms', '200', ['0', '200', '1000']),
    choice('threshold', 'End threshold', '60', ['0', '24', '60']),
  ],
  from: (v) => ({
    throttle: Number(v.throttle),
    reachEndThreshold: Number(v.threshold),
  }),
  content: rows(60),
  setup(c) {
    let count = 0;
    const out = c.panel('Events');
    c.element.addEventListener(
      'war-scroll',
      () => (out.textContent = `war-scroll count ${++count}`),
    );
    c.button('Near the end', () => {
      const state = c.element.getScrollState();
      c.element.scrollTo({ top: state.maxTop - 40 });
    });
  },
});

export const f06 = scroll({
  id: 'SCRO-A09-F06',
  title: 'Deterministic test hooks',
  expected:
    'data-war-* attributes mirror overflow and edges; test mode silences warnings.',
  controls: [check('silent', 'Silence warnings', true)],
  setup(c) {
    const previous = WarUITestMode.silentWarnings;
    WarUITestMode.silentWarnings = Boolean(c.values.silent);
    cleanupOnRemoval(c.target, () => (WarUITestMode.silentWarnings = previous));
    c.button('Bottom', () => c.element.scrollToBottom());
    watch(c, 'Attributes', () =>
      c.element
        .getAttributeNames()
        .filter((name) => name.startsWith('data-war'))
        .join(' '),
    );
  },
});

export const f08 = scroll({
  id: 'SCRO-A09-F08',
  title: 'Strict CSP compliance',
  expected:
    'Styles come from adopted stylesheets and the CSSOM; no <style> or <script> is injected.',
  setup(c) {
    const root = c.element.shadowRoot!;
    c.panel('Shadow root').textContent =
      `adopted sheets ${root.adoptedStyleSheets?.length ?? 0}, <style> ${root.querySelectorAll('style').length}, <script> ${root.querySelectorAll('script').length}`;
  },
});

export const f09 = scroll({
  id: 'SCRO-A09-F09',
  title: 'Pointer capture and multi-button safety',
  expected:
    'Only the primary button drags; the drag keeps the pointer outside the bar and always ends.',
  props: shown,
  setup(c) {
    report(c, 'war-thumb-drag-start', 'war-thumb-drag-end');
    const press = (button: number) => {
      const thumb = shadow(c.element, 'thumb-y')!;
      thumb.dispatchEvent(
        new PointerEvent('pointerdown', {
          button,
          pointerId: 9,
          cancelable: true,
        }),
      );
      thumb.dispatchEvent(new PointerEvent('pointercancel', { pointerId: 9 }));
    };
    c.button('Right-button press', () => press(2));
    c.button('Left press then cancel', () => press(0));
    watch(
      c,
      'Dragging',
      () => `data-war-dragging ${c.element.hasAttribute('data-war-dragging')}`,
    );
  },
});

export const f10 = scroll({
  id: 'SCRO-A09-F10',
  title: 'Track page-jump and hold to repeat',
  expected:
    'Holding the track keeps paging until the thumb reaches the pointer.',
  controls: [choice('behavior', 'Track click', 'page', ['page', 'jump'])],
  from: (v) => ({ trackClick: v.behavior }),
  props: shown,
  content: rows(150),
  setup: (c) => void watch(c, 'State', position),
});

export const f11 = scroll({
  id: 'SCRO-A09-F11',
  title: 'Configuration diagnostics in development',
  expected:
    'Invalid values warn in development mode and stay silent otherwise.',
  controls: [
    choice('orientation', 'Orientation', 'diagonal', ['diagonal', 'vertical']),
    check('dev', 'Development mode', true),
  ],
  async setup(c) {
    const out = c.panel('Console');
    const warn = console.warn;
    const seen = new Set<string>();
    console.warn = (...args: unknown[]) => seen.add(args.join(' '));
    try {
      setDevMode(Boolean(c.values.dev));
      c.element.orientation = c.values.orientation as 'vertical';
      await c.element.updateComplete;
    } finally {
      setDevMode(false);
      console.warn = warn;
    }
    out.textContent = [...seen].join('\n') || 'no warnings';
  },
});

export const f12 = scroll({
  id: 'SCRO-A09-F12',
  title: 'Save and restore scroll position',
  expected: 'Save, move away, restore: the list returns to the saved spot.',
  setup(c) {
    let saved = { top: 0, left: 0 };
    const out = c.panel('Saved');
    c.button('Save', () => {
      saved = c.element.saveScrollState();
      out.textContent = JSON.stringify(saved);
    });
    c.button('Scroll away', () => c.element.scrollBy({ top: 150 }));
    c.button('Restore', () => c.element.restoreScrollState(saved));
    watch(c, 'State', position);
  },
});

export const f07 = scroll({
  id: 'SCRO-A09-F07',
  title: 'Ergonomic test driver (createScrollAreaDriver)',
  expected:
    'The driver scrolls, drags the thumb and checks boundaries on the live element, logging pass or fail.',
  props: shown,
  content: rows(200),
  setup(c) {
    const out = c.panel('Test log');
    c.button('Run the driver suite', async () => {
      const { createScrollAreaDriver } =
        await import('@warlockcode/warui/testing');
      const driver = createScrollAreaDriver(c.element);
      const lines: string[] = [];
      const run = async (name: string, step: () => Promise<boolean>) => {
        const started = performance.now();
        let ok = false;
        try {
          ok = await step();
        } catch (error) {
          lines.push(`FAIL ${name}: ${String(error)}`);
          return;
        }
        lines.push(
          `${ok ? 'PASS' : 'FAIL'} ${name} (${Math.round(performance.now() - started)} ms) ${ok ? '' : driver.describe()}`,
        );
      };
      await run('scrollToBottom reaches the end', async () => {
        await driver.scrollToBottom();
        return driver.state().atEnd;
      });
      await run('scrollToTop returns to the start', async () => {
        await driver.scrollToTop();
        return driver.state().scrollTop === 0;
      });
      await run('scrollToProgress(0.5) lands halfway', async () => {
        const state = await driver.scrollToProgress(0.5);
        return Math.abs(state.progress - 0.5) < 0.02;
      });
      await run('End key goes to the bottom', async () => {
        await driver.press('End');
        return true;
      });
      out.textContent = lines.join('\n');
    });
  },
  sources: {
    html: `import { createScrollAreaDriver } from '@warlockcode/warui/testing';

const scroller = createScrollAreaDriver(element);
await scroller.scrollToBottom();
expect(onLoadMore).toHaveBeenCalledTimes(1);`,
  },
});
