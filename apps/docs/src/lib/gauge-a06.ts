import {
  check,
  choice,
  gauge,
  part,
  setters,
  watch,
  zones,
} from './gauge-example.js';

const tokens: Record<string, string> = {
  '--war-gauge-track-color': 'var(--war-color-secondary)',
  '--war-gauge-fill-color': 'var(--war-color-success)',
  '--war-gauge-needle-color': 'var(--war-color-danger)',
  '--war-gauge-text-color': 'var(--war-color-primary)',
  '--war-gauge-subtext-color': 'var(--war-color-info)',
  '--war-gauge-tick-color': 'var(--war-color-warning)',
  '--war-gauge-font-family': 'monospace',
};

export const f01 = gauge({
  id: 'GAUG-A06-F01',
  title: 'CSS custom property tokens',
  expected: 'Each token restyles its own piece of the gauge.',
  props: { showNeedle: true, majorTickInterval: 20, sublabel: 'tokens' },
  controls: [check('apply', 'Apply tokens', true)],
  setup({ element, values }) {
    if (values.apply)
      for (const [name, value] of Object.entries(tokens))
        element.style.setProperty(name, value);
  },
});

export const f02 = gauge({
  id: 'GAUG-A06-F02',
  title: 'Semantic color variants',
  expected: 'The fill takes the chosen semantic colour.',
  controls: [
    choice('color', 'Color', 'success', [
      'primary',
      'success',
      'warning',
      'danger',
      'info',
      'neutral',
    ]),
  ],
  from: (v) => ({ color: v.color }),
});

export const f03 = gauge({
  id: 'GAUG-A06-F03',
  title: 'Light and dark theme synchronization',
  expected: 'auto follows the page; light and dark force the scheme.',
  controls: [choice('theme', 'Theme', 'dark', ['auto', 'light', 'dark'])],
  from: (v) => ({ theme: v.theme }),
});

export const f04 = gauge({
  id: 'GAUG-A06-F04',
  title: 'CSS shadow parts styling',
  expected: 'Rules on ::part() restyle track, fill, value and label.',
  props: { unit: '%', showNeedle: true, delta: 3 },
  controls: [check('apply', 'Apply parts', true)],
  setup({ element, doc, target, values }) {
    element.classList.add('parts-demo');
    const style = doc.createElement('style');
    if (values.apply)
      style.textContent = `.parts-demo::part(track){opacity:.4}.parts-demo::part(fill){fill:var(--war-color-warning)}.parts-demo::part(needle){fill:var(--war-color-danger)}.parts-demo::part(value){font-style:italic}.parts-demo::part(unit){color:var(--war-color-danger)}.parts-demo::part(label){text-transform:uppercase}.parts-demo::part(badge){outline:1px solid}`;
    target.append(style);
  },
});

export const f05 = gauge({
  id: 'GAUG-A06-F05',
  title: 'Visual style presets',
  expected: 'One preset sets geometry, ticks and needle together.',
  controls: [
    choice('preset', 'Preset', 'classic-dial', [
      'modern-ring',
      'classic-dial',
      'semicircle-kpi',
      'segmented-led',
      'linear-meter',
    ]),
  ],
  from: (v) => ({ preset: v.preset }),
});

export const f06 = gauge({
  id: 'GAUG-A06-F06',
  title: 'Custom SVG defs slot',
  expected: 'Your gradient from the defs slot paints the fill or track.',
  props: { thickness: 22 },
  controls: [choice('target', 'Paint', 'fill', ['fill', 'track'])],
  setup({ element, doc, values }) {
    const ns = 'http://www.w3.org/2000/svg';
    const defs = doc.createElementNS(ns, 'defs');
    defs.setAttribute('slot', 'defs');
    defs.innerHTML =
      '<linearGradient id="sunset"><stop offset="0" stop-color="var(--war-color-warning)"/><stop offset="1" stop-color="var(--war-color-danger)"/></linearGradient>';
    // Gradients must live in the same tree as the drawing that uses them.
    element.shadowRoot!.querySelector('svg')!.prepend(defs);
    if (values.target === 'fill') element.fillUrl = 'sunset';
    else element.trackUrl = 'sunset';
  },
});

export const f07 = gauge({
  id: 'GAUG-A06-F07',
  title: 'Glass and translucent surfaces',
  expected: 'glass blurs what is behind the card.',
  controls: [
    choice('surface', 'Surface', 'glass', ['transparent', 'solid', 'glass']),
    choice('blur', 'Blur', '8px', ['2px', '8px', '16px']),
  ],
  from: (v) => ({ surface: v.surface }),
  setup({ element, target, values }) {
    target.style.background =
      'repeating-linear-gradient(45deg, var(--war-color-primary) 0 12px, transparent 12px 24px)';
    element.style.setProperty('--war-gauge-surface-blur', String(values.blur));
  },
});

export const f08 = gauge({
  id: 'GAUG-A06-F08',
  title: 'Size presets',
  expected: 'sm, md, lg and xl scale dial and text together.',
  controls: [choice('size', 'Size', 'lg', ['sm', 'md', 'lg', 'xl'])],
  from: (v) => ({ size: v.size }),
});

export const f09 = gauge({
  id: 'GAUG-A06-F09',
  title: 'Decorative grid rings',
  expected: 'Dashed guide circles sit inside the dial.',
  props: { variant: 'full', showNeedle: true, showValue: false },
  controls: [
    check('show', 'Grid rings', true),
    choice('count', 'Count', '3', ['1', '3', '6']),
  ],
  from: (v) => ({ showGridRings: v.show, gridRingCount: Number(v.count) }),
});

export const f11 = gauge({
  id: 'GAUG-A06-F11',
  title: 'Shadow DOM encapsulation',
  expected: 'Page CSS for paths and text does not reach inside.',
  controls: [check('hostile', 'Add page CSS', true)],
  setup({ element, doc, target, values, panel }) {
    const style = doc.createElement('style');
    if (values.hostile)
      style.textContent = 'war-gauge path, [part~="value"] { display: none }';
    target.append(style);
    panel('Inside').textContent =
      `fill display: ${getComputedStyle(part(element, 'fill')!).display || 'inline'}`;
  },
});

export const f12 = gauge({
  id: 'GAUG-A06-F12',
  title: 'Print stylesheet',
  expected: 'The preview drops shadows, blur, buttons and tooltips.',
  props: { surface: 'solid', tableToggle: true, ranges: zones },
  controls: [check('preview', 'Print preview', true)],
  from: (v) => ({ printPreview: v.preview }),
  setup(c) {
    setters(c, 20, 90);
    watch(c, 'Preview', () => `printPreview ${c.element.printPreview}`);
  },
});

export const f10 = gauge({
  id: 'GAUG-A06-F10',
  title: 'Smooth colour changes',
  expected:
    'Fill and needle cross-fade when the value enters another range colour.',
  props: { showNeedle: true },
  setup({ element, button }) {
    element.style.setProperty('--war-gauge-color-transition-duration', '600ms');
    for (const [value, tone] of [
      [30, 'success'],
      [65, 'warning'],
      [90, 'danger'],
    ] as const)
      button(`Set ${value}`, () => {
        element.value = value;
        for (const part of ['fill', 'needle'])
          element.style.setProperty(
            `--war-gauge-${part}-color`,
            `var(--war-color-${tone})`,
          );
      });
  },
});
