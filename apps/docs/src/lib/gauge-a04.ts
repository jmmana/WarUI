import { cleanupOnRemoval } from './empty-state-framework-example.js';
import {
  base,
  check,
  choice,
  gauge,
  key,
  setters,
  watch,
  zones,
  type Context,
} from './gauge-example.js';

const animation = (c: Context) => setters(c, 10, 90);

export const f01 = gauge({
  id: 'GAUG-A04-F01',
  title: 'Transitions with easing and duration',
  expected: 'The arc moves to the new value with the chosen timing.',
  props: { showNeedle: true },
  controls: [
    check('animated', 'Animated', true),
    choice('duration', 'Duration', '800', ['200', '800', '2000']),
    choice('easing', 'Easing', 'ease-in-out', [
      'linear',
      'ease-out',
      'ease-in-out',
    ]),
    check('mount', 'Animate on mount', true),
  ],
  from: (v) => ({
    animated: v.animated,
    animationDuration: Number(v.duration),
    animationEasing: v.easing,
    animateOnMount: v.mount,
  }),
  setup: animation,
});

export const f02 = gauge({
  id: 'GAUG-A04-F02',
  title: 'Spring needle with overshoot',
  expected: 'The needle passes the target and settles back.',
  props: { showNeedle: true, animationEasing: 'spring', value: 20 },
  controls: [
    choice('stiffness', 'Stiffness', '170', ['80', '170', '320']),
    choice('damping', 'Damping', '9', ['6', '9', '26']),
  ],
  from: (v) => ({
    springStiffness: Number(v.stiffness),
    springDamping: Number(v.damping),
  }),
  setup: animation,
});

export const f03 = gauge({
  id: 'GAUG-A04-F03',
  title: 'Pointer scrubbing input',
  expected: 'Drag on the dial: war-input while moving, war-change on release.',
  props: { interactive: true, thickness: 20, size: 'lg' },
  controls: [choice('step', 'Step', '1', ['1', '10'])],
  from: (v) => ({ step: Number(v.step) }),
  setup(c) {
    const seen: string[] = [];
    const out = c.panel('Events');
    out.textContent = 'drag the dial';
    for (const name of ['war-input', 'war-change'])
      c.element.addEventListener(name, (e) => {
        seen.push(
          `${name} ${(e as CustomEvent<{ value: number }>).detail.value}`,
        );
        out.textContent = seen.slice(-3).join(', ');
      });
  },
});

export const f04 = gauge({
  id: 'GAUG-A04-F04',
  title: 'Step snapping and detent ticks',
  expected: 'Arrows move one step, PageUp a large step, on tick detents.',
  props: { interactive: true, value: 40, showNeedle: false },
  controls: [
    choice('step', 'Step', '10', ['5', '10', '20']),
    choice('large', 'Large step', '30', ['20', '30', '50']),
  ],
  from: (v) => ({
    step: Number(v.step),
    largeStep: Number(v.large),
    majorTickInterval: Number(v.step),
  }),
  setup(c) {
    for (const name of ['ArrowUp', 'PageUp', 'ArrowDown'])
      c.button(name, () => key(c.element, name));
    watch(c, 'Value', () => `value ${c.element.value}`);
  },
});

export const f05 = gauge({
  id: 'GAUG-A04-F05',
  title: 'Telemetry throttling and smoothing',
  expected: 'Noisy samples are smoothed and capped to maxFps.',
  props: { value: 50, animated: false, showNeedle: true },
  controls: [
    choice('smoothing', 'Smoothing factor', '0.2', ['0.2', '0.5', '1']),
    choice('fps', 'Max FPS', '10', ['0', '2', '10']),
  ],
  from: (v) => ({
    smoothingFactor: Number(v.smoothing),
    maxFps: Number(v.fps),
  }),
  setup(c) {
    const out = c.panel('Stream');
    const view = c.doc.defaultView!;
    let timer = 0;
    let sent = 0;
    let applied = 0;
    out.textContent = 'idle';
    const stop = () => view.clearInterval(timer);
    c.button('Start stream', () => {
      stop();
      timer = view.setInterval(() => {
        sent++;
        if (c.element.pushValue(50 + 40 * Math.sin(sent / 15) + (sent % 7)))
          applied++;
        out.textContent = `samples ${sent}, applied ${applied}`;
      }, 20);
    });
    c.button('Stop', stop);
    cleanupOnRemoval(c.target, stop);
  },
});

export const f06 = gauge({
  id: 'GAUG-A04-F06',
  title: 'Threshold and range events',
  expected: 'Crossing 75 or entering another zone logs an event.',
  props: { value: 40, ranges: zones, thresholds: [75] },
  controls: [check('zones', 'Zones', true)],
  from: (v) => ({ ranges: v.zones ? zones : undefined }),
  setup: (c) => setters(c, 60, 85, 20),
});

export const f07 = gauge({
  id: 'GAUG-A04-F07',
  title: 'Click and drill-down',
  expected: 'Click or press Enter: war-activate opens the detail.',
  props: { clickable: true },
  controls: [check('disabled', 'Disabled', false)],
  from: (v) => ({ disabled: v.disabled }),
  setup(c) {
    const out = c.panel('Detail');
    out.textContent = 'closed';
    c.element.addEventListener('war-activate', (e) => {
      out.textContent = `detail for ${(e as CustomEvent<{ value: number }>).detail.value}`;
    });
    c.button('Press Enter on gauge', () => key(c.element, 'Enter'));
  },
});

export const f08 = gauge({
  id: 'GAUG-A04-F08',
  title: 'Form association and validation',
  expected: 'The form submits the value; required fails while empty.',
  props: { interactive: true, name: 'volume', required: true, value: null },
  controls: [check('required', 'Required', true)],
  from: (v) => ({ required: v.required }),
  setup({ element, doc, target, button, panel }) {
    const form = doc.createElement('form');
    form.append(element);
    target.append(form);
    const out = panel('Form');
    const show = () => {
      const data = new doc.defaultView!.FormData(form).get('volume');
      out.textContent = `checkValidity ${element.checkValidity()}, volume=${String(data)}`;
    };
    button('Set 30', async () => {
      element.value = 30;
      await element.updateComplete;
      show();
    });
    button('Reset form', async () => {
      form.reset();
      await element.updateComplete;
      show();
    });
    button('reportValidity()', () => {
      element.reportValidity();
      show();
    });
    show();
  },
});

export const f09 = gauge({
  id: 'GAUG-A04-F09',
  title: 'PNG and SVG export',
  expected: 'The buttons produce an image of the dial and show a preview.',
  props: { unit: '%' },
  controls: [choice('format', 'Format', 'png', ['png', 'svg'])],
  setup({ element, button, doc, target, panel, values }) {
    const image = doc.createElement('img');
    image.alt = 'Exported gauge';
    image.style.maxInlineSize = '10rem';
    image.hidden = true;
    target.append(image);
    const out = panel('Export');
    const type = values.format === 'svg' ? 'image/svg+xml' : 'image/png';
    out.textContent = `SVG string of ${element.toSVGString().length} characters`;
    button('Preview toDataURL()', async () => {
      image.src = await element.toDataURL({ type });
      image.hidden = false;
      out.textContent = image.src.slice(0, 40);
    });
    button('downloadImage()', () =>
      element.downloadImage(`gauge.${String(values.format)}`),
    );
  },
});

export const f10 = gauge({
  id: 'GAUG-A04-F10',
  title: 'Programmatic methods',
  expected: 'setValue, increment, decrement and reset change the dial.',
  props: { value: 50 },
  controls: [choice('step', 'Step', '5', ['1', '5', '20'])],
  from: (v) => ({ step: Number(v.step) }),
  setup(c) {
    const update = watch(c, 'Value', () => `value ${c.element.value}`);
    const run = (label: string, action: () => void) =>
      c.button(label, () => {
        action();
        update();
      });
    run('increment()', () => c.element.increment());
    run('decrement(2)', () => c.element.decrement(2));
    run('setValue(90)', () => c.element.setValue(90, { animate: false }));
    run('reset()', () => c.element.reset());
  },
});

export const f11 = gauge({
  id: 'GAUG-A04-F11',
  title: 'Disabled and read-only states',
  expected: 'Neither accepts input; disabled also leaves the tab order.',
  props: { interactive: true },
  controls: [
    choice('state', 'State', 'disabled', ['normal', 'disabled', 'readonly']),
  ],
  from: (v) => ({
    disabled: v.state === 'disabled',
    readOnly: v.state === 'readonly',
  }),
  setup(c) {
    c.button('ArrowUp', () => key(c.element, 'ArrowUp'));
    watch(
      c,
      'State',
      () =>
        `value ${c.element.value}, tabindex ${base(c.element).getAttribute('tabindex') ?? 'none'}`,
    );
  },
});

export const f12 = gauge({
  id: 'GAUG-A04-F12',
  title: 'Off-screen animation pause',
  expected:
    'With pauseOffscreen, values set while scrolled away are drawn at once.',
  props: { pauseOffscreen: true, animationDuration: 1500 },
  controls: [check('pause', 'Pause off screen', true)],
  from: (v) => ({ pauseOffscreen: v.pause }),
  setup({ element, doc, target, button, panel }) {
    const scroller = doc.createElement('div');
    scroller.style.cssText =
      'block-size:14rem;overflow:auto;border:1px solid;inline-size:16rem';
    scroller.tabIndex = 0;
    const spacer = doc.createElement('div');
    spacer.style.blockSize = '30rem';
    scroller.append(element, spacer);
    target.append(scroller);
    const out = panel('Drawn');
    out.textContent = 'press the button';
    button('Scroll away and set 5', () => {
      scroller.scrollTop = 400;
      setTimeout(() => {
        element.value = 5;
        setTimeout(() => {
          const arc = element.shadowRoot!.querySelector('[part~="fill"]');
          out.textContent = `100 ms later the arc path has ${arc?.getAttribute('d')?.length ?? 0} characters; scroll up to look`;
        }, 100);
      }, 100);
    });
  },
});
