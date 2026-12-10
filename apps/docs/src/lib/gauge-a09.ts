import { WarUITestMode } from '@warlockcode/warui';
import { cleanupOnRemoval } from './empty-state-framework-example.js';
import {
  check,
  choice,
  gauge,
  part,
  setters,
  watch,
  zones,
} from './gauge-example.js';

const needle = (element: Parameters<typeof part>[0]) =>
  element.shadowRoot!.querySelector<SVGGElement>('g.needle')!;

export const f01 = gauge({
  id: 'GAUG-A09-F01',
  title: 'Composited needle rotation',
  expected: 'The needle moves by a CSS transform; only its angle changes.',
  props: { showNeedle: true, animationDuration: 800 },
  controls: [check('animated', 'Animated', true)],
  from: (v) => ({ animated: v.animated }),
  setup(c) {
    setters(c, 10, 90);
    const out = c.panel('Needle style');
    const show = () =>
      (out.textContent = needle(c.element).getAttribute('style'));
    new MutationObserver(show).observe(needle(c.element), {
      attributes: true,
    });
    show();
  },
});

export const f02 = gauge({
  id: 'GAUG-A09-F02',
  title: 'Static layer caching',
  expected: 'Value changes leave the ticks and zones nodes untouched.',
  props: {
    showNeedle: true,
    ranges: zones,
    majorTickInterval: 10,
    animated: false,
  },
  controls: [check('ticks', 'Ticks', true)],
  from: (v) => ({ majorTickInterval: v.ticks ? 10 : undefined }),
  setup(c) {
    const layer = c.element.shadowRoot!.querySelector('g.static')!;
    let changes = 0;
    const out = c.panel('Static layer');
    out.textContent = 'mutations 0';
    new MutationObserver((list) => {
      changes += list.length;
      out.textContent = `mutations ${changes}`;
    }).observe(layer, { subtree: true, childList: true, attributes: true });
    setters(c, 10, 55, 90);
  },
});

export const f03 = gauge({
  id: 'GAUG-A09-F03',
  title: 'Coalesced high-frequency updates',
  expected: '500 synchronous assignments render once.',
  props: { animated: false },
  controls: [choice('count', 'Assignments', '500', ['50', '500'])],
  setup(c) {
    const out = c.panel('Renders');
    c.button('Burst', async () => {
      let renders = 0;
      const observer = new MutationObserver(() => renders++);
      observer.observe(c.element, {
        attributes: true,
        attributeFilter: ['data-war-percent'],
      });
      for (let i = 0; i < Number(c.values.count); i++)
        c.element.value = (i * 7) % 101;
      await c.element.updateComplete;
      c.element.flush();
      await c.element.updateComplete;
      observer.disconnect();
      out.textContent = `percent attribute written ${renders} time(s), value ${c.element.value}`;
    });
  },
});

export const f05 = gauge({
  id: 'GAUG-A09-F05',
  title: 'Shared ResizeObserver pool',
  expected: 'Many gauges use one observer.',
  props: { size: 'sm', autoFitText: true },
  controls: [choice('count', 'Gauges', '6', ['2', '6', '12'])],
  setup({ add, values, panel, element }) {
    for (let i = 1; i < Number(values.count); i++)
      add({ value: i * 8, size: 'sm', autoFitText: true });
    const constructor = element.constructor as typeof element.constructor & {
      observedCount: number;
    };
    panel('Pool').textContent =
      `one shared observer watching ${constructor.observedCount} gauge(s)`;
  },
});

export const f06 = gauge({
  id: 'GAUG-A09-F06',
  title: 'Background tab suspension',
  expected:
    'When the page is hidden the animation stops and the value is drawn.',
  props: { animationDuration: 3000, value: 0, showNeedle: true },
  controls: [check('pause', 'Pause when hidden', true)],
  from: (v) => ({ pauseWhenHidden: v.pause }),
  setup({ element, button, doc, panel }) {
    const out = panel('Needle');
    out.textContent = 'press, then read';
    button('Animate to 100 and hide the tab', () => {
      element.value = 100;
      setTimeout(() => {
        if (!element.isConnected) return;
        // Simulates the browser reporting a hidden page.
        Object.defineProperty(doc, 'hidden', {
          configurable: true,
          value: true,
        });
        doc.dispatchEvent(new doc.defaultView!.Event('visibilitychange'));
        delete (doc as { hidden?: boolean }).hidden;
        setTimeout(() => {
          out.textContent = needle(element).getAttribute('style');
        }, 30);
      }, 200);
    });
  },
});

export const f07 = gauge({
  id: 'GAUG-A09-F07',
  title: 'Formatter cache',
  expected: 'Equal locale and options reuse one Intl.NumberFormat.',
  props: { majorTickInterval: 10, showTickLabels: true },
  controls: [choice('locale', 'Locale', 'en', ['en', 'de'])],
  from: (v) => ({ locale: v.locale }),
  async setup(c) {
    const { WarGauge } =
      await import('@warlockcode/warui/components/gauge/war-gauge');
    const update = watch(
      c,
      'Cache',
      () => `cached formatters: ${WarGauge.formatterCacheSize}`,
    );
    c.button('clearFormatterCache()', () => {
      WarGauge.clearFormatterCache();
      update();
    });
  },
});

export const f08 = gauge({
  id: 'GAUG-A09-F08',
  title: 'Deadband and visual throttle',
  expected: 'Changes smaller than the deadband are ignored.',
  props: { value: 50, animated: false, decimals: 1 },
  controls: [
    choice('delta', 'Min render delta', '5', ['0', '5', '20']),
    choice('fps', 'Max FPS', '0', ['0', '1']),
  ],
  from: (v) => ({ minRenderDelta: Number(v.delta), maxFps: Number(v.fps) }),
  setup({ element, button, log }) {
    for (const step of [2, 10, 30])
      button(`Push +${step}`, () =>
        log(
          `push +${step}: ${element.pushValue((element.value ?? 0) + step) ? 'drawn' : 'ignored'}`,
        ),
      );
  },
});

export const f09 = gauge({
  id: 'GAUG-A09-F09',
  title: 'Shared constructable stylesheets',
  expected: 'All instances adopt the same stylesheet objects.',
  props: { size: 'sm' },
  setup({ element, add, panel }) {
    const other = add({ value: 20, size: 'sm' });
    void other.updateComplete.then(() => {
      const a = element.shadowRoot!.adoptedStyleSheets;
      const b = other.shadowRoot!.adoptedStyleSheets;
      panel('Sheets').textContent =
        `${a.length} adopted, shared: ${a.every((sheet, i) => sheet === b[i])}`;
    });
  },
});

export const f10 = gauge({
  id: 'GAUG-A09-F10',
  title: 'Lifecycle cleanup',
  expected: 'Removing gauges releases them from the shared observer.',
  setup({ element, add, button, panel }) {
    const type = element.constructor as typeof element.constructor & {
      observedCount: number;
    };
    const extra = [add({ value: 10 }), add({ value: 90 })];
    const out = panel('Observed');
    const show = () => (out.textContent = `observed ${type.observedCount}`);
    show();
    button('destroy() two gauges', () => {
      for (const gauge_ of extra) gauge_.destroy();
      show();
    });
  },
});

export const f11 = gauge({
  id: 'GAUG-A09-F11',
  title: 'Input sanitization and error tolerance',
  expected: 'Bad numbers and throwing formatters never break the dial.',
  controls: [
    choice('case', 'Bad input', 'NaN value', [
      'NaN value',
      'max below min',
      'throwing formatter',
      'broken ranges',
    ]),
  ],
  from: (v) =>
    ({
      'NaN value': { value: NaN },
      'max below min': { min: 100, max: 0 },
      'throwing formatter': {
        valueFormatter: () => {
          throw new Error('boom');
        },
      },
      'broken ranges': { ranges: [{ start: 90, end: 10 }] },
    })[String(v.case)]!,
  setup: (c) =>
    void watch(
      c,
      'State',
      () => `data-war-percent=${c.element.getAttribute('data-war-percent')}`,
    ),
});

export const f12 = gauge({
  id: 'GAUG-A09-F12',
  title: 'Deterministic test hooks',
  expected: 'data-war-* attributes mirror the state; flush() is synchronous.',
  props: { ranges: zones },
  controls: [check('instant', 'Test mode', true)],
  setup(c) {
    const previous = WarUITestMode.instantTransitions;
    WarUITestMode.instantTransitions = Boolean(c.values.instant);
    cleanupOnRemoval(
      c.target,
      () => (WarUITestMode.instantTransitions = previous),
    );
    setters(c, 20, 95);
    const out = c.panel('Attributes');
    const show = () =>
      (out.textContent = c.element
        .getAttributeNames()
        .filter((name) => name.startsWith('data-war'))
        .map((name) => `${name}=${c.element.getAttribute(name)}`)
        .join(' '));
    new MutationObserver(show).observe(c.element, { attributes: true });
    void c.element.updateComplete.then(show);
  },
});

export const f04 = gauge({
  id: 'GAUG-A09-F04',
  title: 'Hybrid HiDPI Canvas 2D renderer for extreme tick/ring density',
  expected:
    'Canvas drops the shadow DOM to a few nodes; the dial and its meter semantics stay the same.',
  props: {
    showNeedle: true,
    majorTickInterval: 5,
    minorTicksPerInterval: 4,
    renderer: 'auto',
  },
  controls: [
    choice('renderer', 'Renderer', 'auto', ['auto', 'svg', 'canvas']),
    choice('major', 'Major ticks every', '5', ['25', '5', '1']),
  ],
  from: (v) => ({
    renderer: v.renderer,
    majorTickInterval: Number(v.major) || 5,
  }),
  setup(c) {
    setters(c, 10, 90);
    watch(
      c,
      'Renderer',
      () =>
        `${c.element.activeRenderer}; ${c.element.shadowRoot!.querySelectorAll('*').length} nodes in the shadow root`,
    );
  },
  code: '<war-gauge renderer="auto" major-tick-interval="1" minor-ticks-per-interval="3"></war-gauge>',
});
