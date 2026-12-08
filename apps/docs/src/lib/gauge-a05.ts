import {
  base,
  check,
  choice,
  gauge,
  key,
  setters,
  spoken,
  watch,
  zones,
} from './gauge-example.js';

const aria = (element: Parameters<typeof base>[0], names: string[]) =>
  names
    .map((name) => `${name}=${base(element).getAttribute(name) ?? 'none'}`)
    .join('  ');

export const f01 = gauge({
  id: 'GAUG-A05-F01',
  title: 'meter versus slider role',
  expected: 'A read-only gauge is a meter; interactive turns it into a slider.',
  controls: [check('interactive', 'Interactive', false)],
  from: (v) => ({ interactive: v.interactive }),
  setup: (c) =>
    void watch(c, 'ARIA', () =>
      aria(c.element, [
        'role',
        'tabindex',
        'aria-valuemin',
        'aria-valuemax',
        'aria-valuenow',
      ]),
    ),
});

export const f02 = gauge({
  id: 'GAUG-A05-F02',
  title: 'WAI-ARIA keyboard navigation',
  expected: 'Arrows step, PageUp/Down jump, Home and End go to the bounds.',
  props: { interactive: true, value: 50 },
  controls: [choice('step', 'Step', '1', ['1', '5'])],
  from: (v) => ({ step: Number(v.step), largeStep: 10 }),
  setup(c) {
    for (const name of ['ArrowRight', 'PageUp', 'Home', 'End'])
      c.button(name, () => key(c.element, name));
    watch(c, 'Value', () => `value ${c.element.value}`);
  },
});

export const f03 = gauge({
  id: 'GAUG-A05-F03',
  title: 'Readable value text with zone narration',
  expected: 'aria-valuetext says the number, unit and zone.',
  props: { unit: 'percent', ranges: zones },
  controls: [check('custom', 'Own aria text', false)],
  from: (v) => ({
    ariaValueText: v.custom ? 'Two thirds of capacity' : '',
  }),
  setup(c) {
    setters(c, 20, 95);
    const out = c.panel('aria-valuetext');
    const show = () =>
      (out.textContent = base(c.element).getAttribute('aria-valuetext'));
    new MutationObserver(show).observe(base(c.element), { attributes: true });
    show();
  },
});

export const f04 = gauge({
  id: 'GAUG-A05-F04',
  title: 'Throttled live-region alerts',
  expected: 'Zone changes are announced, at most once per cooldown.',
  props: { value: 20, ranges: zones, announceThresholds: true },
  controls: [
    choice('politeness', 'Politeness', 'polite', ['polite', 'assertive']),
    choice('cooldown', 'Cooldown ms', '1000', ['0', '1000', '4000']),
  ],
  from: (v) => ({
    announcePoliteness: v.politeness,
    announceCooldown: Number(v.cooldown),
  }),
  setup(c) {
    setters(c, 65, 90, 30);
    const out = c.panel('Live region');
    const node = c.element.shadowRoot!.querySelector('[role="status"]')!;
    new MutationObserver(() => (out.textContent = spoken(c.element))).observe(
      node,
      { subtree: true, childList: true, characterData: true },
    );
  },
});

export const f05 = gauge({
  id: 'GAUG-A05-F05',
  title: 'High-contrast focus ring',
  expected: 'Focus shows a ring using the focus tokens.',
  props: { interactive: true },
  controls: [
    choice('width', 'Width', '4px', ['2px', '4px']),
    choice('offset', 'Offset', '4px', ['0px', '4px']),
  ],
  setup(c) {
    c.element.style.setProperty(
      '--war-gauge-focus-ring-width',
      String(c.values.width),
    );
    c.element.style.setProperty(
      '--war-gauge-focus-ring-offset',
      String(c.values.offset),
    );
    c.button('Focus gauge', () =>
      base(c.element).focus({ focusVisible: true } as FocusOptions),
    );
  },
});

export const f06 = gauge({
  id: 'GAUG-A05-F06',
  title: 'Reduced motion adaptation',
  expected: 'With the system setting on, values jump instead of animating.',
  props: { animationDuration: 1200 },
  controls: [check('respect', 'Respect reduced motion', true)],
  from: (v) => ({ respectReducedMotion: v.respect }),
  setup(c) {
    setters(c, 10, 90);
    c.panel('System').textContent =
      `prefers-reduced-motion: ${matchMedia('(prefers-reduced-motion: reduce)').matches}`;
  },
});

export const f07 = gauge({
  id: 'GAUG-A05-F07',
  title: 'Windows High Contrast support',
  expected: 'forcedColors previews the rules used by forced-colors: active.',
  props: { ranges: zones, showNeedle: true },
  controls: [check('forced', 'Forced colours preview', true)],
  from: (v) => ({ forcedColors: v.forced }),
});

export const f08 = gauge({
  id: 'GAUG-A05-F08',
  title: 'Color-blind safe pattern fills',
  expected: 'Each zone has its own texture as well as its colour.',
  props: { rangeMode: 'track', size: 'lg', thickness: 24, showValue: false },
  controls: [check('patterns', 'Patterns', true)],
  from: (v) => ({
    ranges: zones.map((zone, i) => ({
      ...zone,
      pattern: v.patterns
        ? (['stripes', 'dots', 'crosshatch'] as const)[i]
        : 'none',
    })),
    showLegend: true,
    value: 0,
  }),
});

export const f09 = gauge({
  id: 'GAUG-A05-F09',
  title: 'Accessible summary and table fallback',
  expected: 'The toggle swaps the dial for a table of the zones.',
  props: { ranges: zones, tableToggle: true },
  controls: [check('describe', 'Describe ranges', true)],
  from: (v) => ({ describeRanges: v.describe }),
  setup: (c) =>
    void watch(c, 'getAccessibleSummary()', () =>
      c.element.getAccessibleSummary(),
    ),
});

export const f10 = gauge({
  id: 'GAUG-A05-F10',
  title: 'Minimum touch target size',
  expected: 'Hit slop pads the drag surface around a small gauge.',
  props: { interactive: true, size: 'sm' },
  controls: [choice('slop', 'Hit slop', '12', ['0', '12', '24'])],
  from: (v) => ({ touchHitSlop: Number(v.slop) }),
  setup(c) {
    c.element.style.border = '1px dashed';
    watch(c, 'Target', () => {
      const box = c.element
        .shadowRoot!.querySelector('[part~="plot"]')!
        .getBoundingClientRect();
      return `${Math.round(box.width)} x ${Math.round(box.height)} px`;
    });
  },
});

export const f11 = gauge({
  id: 'GAUG-A05-F11',
  title: 'Labelling by an external heading',
  expected: 'The gauge takes its name and description from page text.',
  props: { label: '' },
  controls: [check('external', 'Use external text', true)],
  setup(c) {
    const heading = c.doc.createElement('h4');
    heading.id = 'gauge-heading';
    heading.textContent = 'Server temperature';
    const note = c.doc.createElement('p');
    note.id = 'gauge-note';
    note.textContent = 'Measured at the intake';
    c.target.prepend(heading, note);
    if (c.values.external) {
      c.element.setAttribute('aria-labelledby', 'gauge-heading');
      c.element.setAttribute('aria-describedby', 'gauge-note');
    } else c.element.setAttribute('aria-label', 'Temperature');
    c.element.requestUpdate();
    watch(c, 'ARIA', () => aria(c.element, ['aria-label', 'aria-description']));
  },
});

export const f12 = gauge({
  id: 'GAUG-A05-F12',
  title: 'Escape cancels a drag',
  expected: 'Press Escape while dragging: the value returns to where it was.',
  props: { interactive: true, value: 30, thickness: 20, size: 'lg' },
  controls: [check('interactive', 'Interactive', true)],
  from: (v) => ({ interactive: v.interactive }),
  setup(c) {
    c.button('Simulate drag then Escape', () => {
      const plot = c.element.shadowRoot!.querySelector('[part~="plot"]')!;
      const box = plot.getBoundingClientRect();
      plot.dispatchEvent(
        new PointerEvent('pointerdown', {
          pointerId: 3,
          clientX: box.right - 10,
          clientY: box.top + box.height / 2,
          cancelable: true,
        }),
      );
      const during = c.element.value;
      key(c.element, 'Escape');
      c.log(`during drag ${during}, after Escape ${c.element.value}`);
    });
  },
});
