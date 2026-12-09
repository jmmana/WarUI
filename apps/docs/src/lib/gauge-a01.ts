import { check, choice, gauge, levels } from './gauge-example.js';

const value = levels();
const fromValue = (v: Record<string, unknown>) => ({ value: Number(v.value) });

export const f01 = gauge({
  id: 'GAUG-A01-F01',
  title: 'Full circular 360-degree gauge',
  expected: 'The ring fills clockwise from the top to the value.',
  props: { variant: 'full', unit: '%' },
  controls: [value],
  from: fromValue,
});

export const f02 = gauge({
  id: 'GAUG-A01-F02',
  title: 'Semi-circular 180-degree gauge',
  expected: 'A half dial from left to right with the readout under it.',
  props: { variant: 'semicircle' },
  controls: [value],
  from: fromValue,
});

export const f03 = gauge({
  id: 'GAUG-A01-F03',
  title: 'Open arch speedometer layout',
  expected: 'An arch with rounded corners and an open bottom.',
  controls: [choice('sweep', 'Sweep', '270', ['240', '270'])],
  from: (v) => ({
    startAngle: -Number(v.sweep) / 2,
    endAngle: Number(v.sweep) / 2,
    cornerRadius: 6,
  }),
});

export const f04 = gauge({
  id: 'GAUG-A01-F04',
  title: 'Linear horizontal and vertical modes',
  expected: 'A straight bar replaces the arc, left to right or bottom up.',
  controls: [
    choice('orientation', 'Orientation', 'horizontal', [
      'horizontal',
      'vertical',
    ]),
    choice('thickness', 'Bar thickness', '16', ['8', '16', '32']),
  ],
  from: (v) => ({
    type: 'linear',
    orientation: v.orientation,
    barThickness: Number(v.thickness),
  }),
});

export const f05 = gauge({
  id: 'GAUG-A01-F05',
  title: 'Clockwise and counter-clockwise sweep',
  expected: 'Counter-clockwise fills from the right end of the arch.',
  controls: [
    choice('direction', 'Direction', 'counterclockwise', [
      'clockwise',
      'counterclockwise',
    ]),
  ],
  from: (v) => ({ sweepDirection: v.direction }),
});

export const f06 = gauge({
  id: 'GAUG-A01-F06',
  title: 'Track thickness and inner radius ratio',
  expected: 'Thickness or inner radius changes how wide the ring is.',
  controls: [
    choice('mode', 'Set by', 'thickness', ['thickness', 'innerRadius']),
    choice('amount', 'Amount', 'thick', ['thin', 'thick']),
  ],
  from: (v) =>
    v.mode === 'thickness'
      ? { thickness: v.amount === 'thin' ? 4 : 28 }
      : { innerRadius: v.amount === 'thin' ? 0.92 : 0.6 },
});

export const f07 = gauge({
  id: 'GAUG-A01-F07',
  title: 'Arc corner radius and cap styles',
  expected: 'butt is flat, round is a half circle and square extends the end.',
  controls: [
    choice('cap', 'Cap', 'round', ['butt', 'round', 'square']),
    choice('corner', 'Corner radius', '0', ['0', '4', '10']),
  ],
  from: (v) => ({
    capStyle: v.cap,
    cornerRadius: Number(v.corner),
    thickness: 24,
  }),
});

export const f08 = gauge({
  id: 'GAUG-A01-F08',
  title: 'Concentric multi-ring gauges',
  expected: 'Three rings share one centre, each with its own value.',
  controls: [choice('gap', 'Ring gap', '3', ['1', '3', '8'])],
  from: (v) => ({
    variant: 'full',
    ringGap: Number(v.gap),
    showLegend: true,
    showValue: false,
    rings: [
      { value: 80, label: 'Move', color: 'var(--war-color-danger)' },
      { value: 55, label: 'Exercise', color: 'var(--war-color-success)' },
      { value: 35, label: 'Stand', color: 'var(--war-color-info)' },
    ],
  }),
});

export const f09 = gauge({
  id: 'GAUG-A01-F09',
  title: 'Quadrant and custom sector gauges',
  expected: 'The dial covers one quadrant, or any angles you give.',
  controls: [
    choice('variant', 'Sector', 'quadrant-tr', [
      'quadrant-tl',
      'quadrant-tr',
      'quadrant-bl',
      'quadrant-br',
      'custom',
    ]),
  ],
  from: (v) =>
    v.variant === 'custom'
      ? { startAngle: -30, endAngle: 150 }
      : { variant: v.variant },
});

export const f10 = gauge({
  id: 'GAUG-A01-F10',
  title: 'Responsive sizing with locked aspect ratio',
  expected: 'A responsive gauge follows its box between the limits.',
  controls: [
    choice('box', 'Container', '240px', ['100px', '240px', '600px']),
    check('responsive', 'Responsive', true),
  ],
  from: (v) => ({ responsive: v.responsive, minSize: 120, maxSize: 320 }),
  setup({ element, doc, target, values }) {
    const box = doc.createElement('div');
    box.style.cssText = `inline-size:${String(values.box)};border:2px dashed`;
    box.append(element);
    target.append(box);
  },
});

export const f11 = gauge({
  id: 'GAUG-A01-F11',
  title: 'Hollow center slot and safe area',
  expected: 'Your content sits inside the hole, sized to the safe area.',
  props: { variant: 'full' },
  markup: '<div slot="center"><strong>68 GB</strong><br>of 100 GB</div>',
  controls: [choice('thickness', 'Thickness', '10', ['10', '30'])],
  from: (v) => ({ thickness: Number(v.thickness) }),
});

export const f12 = gauge({
  id: 'GAUG-A01-F12',
  title: 'Track visibility, colour and shadow',
  expected: 'Hide the background arc, tint it or lift it with a shadow.',
  controls: [
    check('show', 'Show track', true),
    check('tint', 'Tinted track', false),
    check('shadow', 'Shadow', true),
  ],
  from: (v) => ({
    showTrack: v.show,
    trackColor: v.tint ? 'var(--war-color-warning)' : '',
    trackShadow: v.shadow,
    thickness: 20,
  }),
});

export const f13 = gauge({
  id: 'GAUG-A01-F13',
  title: 'Padding and label overflow containment',
  expected:
    'With auto fit the drawing grows its box so outer labels stay inside.',
  controls: [
    check('fit', 'Auto fit labels', true),
    choice('padding', 'Padding', '4', ['0', '4', '20']),
  ],
  from: (v) => ({
    autoFitLabels: v.fit,
    padding: Number(v.padding),
    showTickLabels: true,
    majorTickInterval: 20,
  }),
  setup({ element }) {
    element.style.border = '1px dashed';
  },
});

export const f14 = gauge({
  id: 'GAUG-A01-F14',
  title: 'Scale synchronization group',
  expected:
    'In a group both dials use the widest domain, so equal values look equal.',
  props: { value: 40, max: 50, label: 'Max 50', showMinMaxLabels: true },
  controls: [check('sync', 'Synchronize', true)],
  from: (v) => ({ syncGroup: v.sync ? 'docs-sync' : '' }),
  setup({ add, values }) {
    add({
      value: 40,
      max: 200,
      label: 'Max 200',
      showMinMaxLabels: true,
      syncGroup: values.sync ? 'docs-sync' : '',
    });
  },
});
