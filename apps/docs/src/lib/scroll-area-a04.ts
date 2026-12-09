import {
  canvas,
  cards,
  check,
  choice,
  position,
  report,
  rows,
  scroll,
  shadow,
  watch,
  type Context,
} from './scroll-area-example.js';

const wheel = (c: Context, deltaY: number, init: WheelEventInit = {}) =>
  shadow(c.element, 'viewport')!.dispatchEvent(
    new WheelEvent('wheel', { deltaY, cancelable: true, ...init }),
  );

export const f01 = scroll({
  id: 'SCRO-A04-F01',
  title: 'Wheel and trackpad scrolling',
  expected:
    'The wheel moves at the chosen speed; wheelToHorizontal turns it sideways.',
  controls: [
    choice('speed', 'Wheel speed', '2', ['0.5', '1', '2', '4']),
    check('sideways', 'Wheel to horizontal', true),
  ],
  from: (v) => ({
    wheelSpeed: Number(v.speed),
    wheelToHorizontal: v.sideways,
    orientation: 'horizontal',
    height: undefined,
  }),
  content: cards(),
  setup(c) {
    c.button('Send wheel 100', () => wheel(c, 100));
    watch(c, 'State', position);
  },
});

export const f02 = scroll({
  id: 'SCRO-A04-F02',
  title: 'Touch inertia and momentum',
  expected:
    'On a touch screen: native uses the platform, custom glides by friction, none stops with the finger.',
  controls: [
    choice('momentum', 'Momentum', 'custom', ['native', 'custom', 'none']),
    choice('friction', 'Friction', '0.92', ['0.8', '0.92', '0.98']),
  ],
  from: (v) => ({ momentum: v.momentum, friction: Number(v.friction) }),
  content: rows(80),
  setup(c) {
    c.button('Simulate a flick', () => {
      const viewport = shadow(c.element, 'viewport')!;
      const send = (type: string, clientY: number) =>
        viewport.dispatchEvent(
          new PointerEvent(type, {
            pointerId: 7,
            pointerType: 'touch',
            clientY,
          }),
        );
      send('pointerdown', 180);
      send('pointermove', 140);
      send('pointermove', 100);
      send('pointerup', 100);
    });
    watch(c, 'State', position);
  },
});

export const f03 = scroll({
  id: 'SCRO-A04-F03',
  title: 'Drag to scroll',
  expected:
    'Drag the canvas with the mouse to pan it; small moves still click.',
  controls: [
    check('drag', 'Drag to scroll', true),
    choice('threshold', 'Threshold', '4', ['4', '40']),
  ],
  from: (v) => ({
    dragToScroll: v.drag,
    dragThreshold: Number(v.threshold),
    orientation: 'both',
  }),
  content: canvas(),
  setup: (c) => void watch(c, 'State', position),
});

export const f04 = scroll({
  id: 'SCRO-A04-F04',
  title: 'Overscroll and bounce',
  expected:
    'Push past an edge: the event reports it, and contain or none keep the page still.',
  controls: [
    choice('overscroll', 'Overscroll', 'contain', ['auto', 'contain', 'none']),
  ],
  from: (v) => ({ overscroll: v.overscroll }),
  setup(c) {
    report(c, 'war-overscroll-change');
    c.button('Push past the top', () => wheel(c, -100));
  },
});

export const f05 = scroll({
  id: 'SCRO-A04-F05',
  title: 'Scroll chaining policy',
  expected:
    'At the edge, input reaches the parent only on the chosen axis and after the delay.',
  controls: [
    choice('chain', 'Chain', 'auto', ['auto', 'none', 'parent']),
    choice('delay', 'Delay ms', '0', ['0', '1000']),
    choice('axis', 'Axis', 'both', ['both', 'x', 'y']),
  ],
  from: (v) => ({
    chain: v.chain,
    chainDelay: Number(v.delay),
    chainAxis: v.axis,
  }),
  setup(c) {
    const out = c.panel('Last wheel at the edge');
    c.button('Wheel up at the top', () => {
      out.textContent = wheel(c, -100) ? 'passed to the parent' : 'kept inside';
    });
  },
});

export const f06 = scroll({
  id: 'SCRO-A04-F06',
  title: 'Scroll lock',
  expected: 'While locked, wheel, keys and scrollTo do nothing.',
  setup(c) {
    c.button('lockScroll()', () => c.element.lockScroll());
    c.button('unlockScroll()', () => c.element.unlockScroll());
    c.button('scrollBy 80', () => c.element.scrollBy({ top: 80 }));
    watch(c, 'State', (s) => `locked ${c.element.locked}, ${position(s)}`);
  },
});

export const f07 = scroll({
  id: 'SCRO-A04-F07',
  title: 'Edge shadows and fade masks',
  expected: 'A shadow or fade shows only on the edges that hide more content.',
  controls: [
    choice('shadows', 'Effect', 'shadow', ['none', 'shadow', 'fade']),
    choice('size', 'Edge size', '24', ['12', '24', '48']),
  ],
  from: (v) => ({ scrollShadows: v.shadows, edgeSize: Number(v.size) }),
  setup(c) {
    c.button('Middle', () => c.element.scrollTo({ top: 200 }));
  },
});

export const f08 = scroll({
  id: 'SCRO-A04-F08',
  title: 'Overscroll glow and rubber-band effects',
  expected: 'Pushing past the top shows a glow or stretches the content.',
  controls: [
    choice('feedback', 'Feedback', 'glow', ['none', 'glow', 'stretch']),
  ],
  from: (v) => ({ edgeFeedback: v.feedback }),
  setup(c) {
    report(c, 'war-edge-feedback');
    c.button('Push past the top', () => wheel(c, -100));
  },
});

export const f09 = scroll({
  id: 'SCRO-A04-F09',
  title: 'Pull to refresh',
  expected:
    'At the top, drag down past the threshold and release: refresh runs and completes.',
  controls: [choice('threshold', 'Threshold', '60', ['40', '60', '120'])],
  from: (v) => ({ pullToRefresh: true, pullThreshold: Number(v.threshold) }),
  setup(c) {
    let count = 0;
    c.element.addEventListener('war-refresh', () =>
      setTimeout(() => {
        c.element.insertAdjacentHTML(
          'afterbegin',
          `<div>Fresh item ${++count}</div>`,
        );
        c.element.completeRefresh();
      }, 800),
    );
    c.button('Simulate pull', () => {
      c.element.scrollToTop();
      const viewport = shadow(c.element, 'viewport')!;
      const send = (type: string, clientY: number) =>
        viewport.dispatchEvent(
          new PointerEvent(type, { pointerId: 8, clientY }),
        );
      send('pointerdown', 10);
      send('pointermove', 200);
      send('pointerup', 200);
    });
  },
});

export const f10 = scroll({
  id: 'SCRO-A04-F10',
  title: 'Auto-scroll during drag',
  expected:
    'Drag the chip near the top or bottom edge and the list scrolls under it.',
  controls: [
    choice('speed', 'Speed', '8', ['3', '8', '20']),
    choice('zone', 'Zone', '40', ['20', '40', '80']),
  ],
  from: (v) => ({
    autoScrollOnDrag: true,
    autoScrollSpeed: Number(v.speed),
    autoScrollZone: Number(v.zone),
  }),
  content: `<div draggable="true" style="padding:0.5rem;border:1px dashed">Drag me</div>${rows()}`,
  setup(c) {
    c.button('startAutoScroll()', () => c.element.startAutoScroll(0, 4));
    c.button('stopAutoScroll()', () => c.element.stopAutoScroll());
    watch(c, 'State', position);
  },
});

export const f11 = scroll({
  id: 'SCRO-A04-F11',
  title: 'Keyboard scrolling keys',
  expected: 'Focus the list: arrows use keyStep, and j/k work with the keymap.',
  controls: [
    choice('step', 'Key step', '40', ['20', '40', '120']),
    check('keyboard', 'Keyboard', true),
    check('vim', 'j / k keymap', true),
  ],
  from: (v) => ({
    keyStep: Number(v.step),
    keyboard: v.keyboard,
    keymap: v.vim ? { j: 'down', k: 'up' } : undefined,
  }),
  setup(c) {
    c.button('Focus list', () => shadow(c.element, 'viewport')!.focus());
    report(c, 'war-key-scroll');
  },
});

export const f12 = scroll({
  id: 'SCRO-A04-F12',
  title: 'Zoom and pinch scrolling interplay',
  expected:
    'zoomTo() or ctrl+wheel (trackpad pinch) scales the content and keeps the focus point.',
  controls: [
    choice('origin', 'Zoom origin', 'center', ['pointer', 'center', 'start']),
  ],
  from: (v) => ({ zoomable: true, zoomOrigin: v.origin, orientation: 'both' }),
  content: canvas(600, 400),
  setup(c) {
    c.button('Zoom in', () => c.element.zoomTo(c.element.zoom * 1.25));
    c.button('Zoom out', () => c.element.zoomTo(c.element.zoom / 1.25));
    watch(
      c,
      'Zoom',
      (s) => `zoom ${c.element.zoom.toFixed(2)}, ${position(s)}`,
      ['war-zoom-change'],
    );
  },
});
