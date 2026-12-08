import {
  check,
  choice,
  gauge,
  levels,
  setters,
  watch,
  zones,
} from './gauge-example.js';

const value = levels();
const fromValue = (v: Record<string, unknown>) => ({ value: Number(v.value) });

export const f01 = gauge({
  id: 'GAUG-A02-F01',
  title: 'Custom domain and negative ranges',
  expected: 'The dial spans -40 to 60; clamp keeps the arc inside.',
  props: { min: -40, max: 60, unit: '°C', showMinMaxLabels: true },
  controls: [
    choice('value', 'Value', '-10', ['-40', '-10', '25', '90']),
    check('clamp', 'Clamp', true),
  ],
  from: (v) => ({ value: Number(v.value), clamp: v.clamp }),
});

export const f02 = gauge({
  id: 'GAUG-A02-F02',
  title: 'Zero-origin split bar',
  expected: 'The fill grows left or right from zero.',
  props: { min: -100, max: 100, originValue: 0, showMinMaxLabels: true },
  controls: [
    choice('value', 'Value', '-45', ['-80', '-45', '30', '90']),
    choice('type', 'Type', 'linear', ['linear', 'radial']),
  ],
  from: (v) => ({ value: Number(v.value), type: v.type }),
});

export const f03 = gauge({
  id: 'GAUG-A02-F03',
  title: 'Major and minor ticks',
  expected: 'Ticks sit inside, outside or across the arc.',
  controls: [
    choice('position', 'Position', 'outside', ['inside', 'outside', 'cross']),
    choice('minor', 'Minor per step', '4', ['0', '1', '4']),
    choice('length', 'Major length', '8', ['5', '8', '14']),
  ],
  from: (v) => ({
    majorTickInterval: 10,
    tickPosition: v.position,
    minorTicksPerInterval: Number(v.minor),
    majorTickLength: Number(v.length),
  }),
});

export const f04 = gauge({
  id: 'GAUG-A02-F04',
  title: 'Tick labels, collisions and rotation',
  expected: 'Labels rotate as chosen and crowded ones are dropped.',
  controls: [
    choice('orientation', 'Rotation', 'horizontal', [
      'horizontal',
      'radial',
      'tangential',
    ]),
    choice('interval', 'Interval', '10', ['5', '10', '25']),
    check('hide', 'Hide overlapping', true),
  ],
  from: (v) => ({
    showTickLabels: true,
    majorTickInterval: Number(v.interval),
    tickLabelOrientation: v.orientation,
    hideOverlappingLabels: v.hide,
    size: 'lg',
  }),
});

export const f05 = gauge({
  id: 'GAUG-A02-F05',
  title: 'Semantic color ranges',
  expected: 'Zones colour the track, an outer band or the fill itself.',
  controls: [
    choice('mode', 'Range mode', 'band', ['track', 'band', 'fill']),
    value,
  ],
  from: (v) => ({
    ranges: zones,
    rangeMode: v.mode,
    value: Number(v.value),
    showLegend: true,
  }),
});

export const f06 = gauge({
  id: 'GAUG-A02-F06',
  title: 'Segmented block gauge',
  expected: 'Blocks light up; partial fill shows the fraction of the last one.',
  controls: [
    choice('segments', 'Segments', '10', ['5', '10', '30']),
    choice('gap', 'Gap', '3', ['1', '3', '8']),
    check('partial', 'Partial fill', true),
    value,
  ],
  from: (v) => ({
    segments: Number(v.segments),
    segmentGap: Number(v.gap),
    partialSegmentFill: v.partial,
    value: Number(v.value),
    thickness: 20,
  }),
});

export const f07 = gauge({
  id: 'GAUG-A02-F07',
  title: 'Multi-stop gradient fill',
  expected:
    'arc paints the gradient along the arc; value picks one colour for the value.',
  controls: [choice('mode', 'Mode', 'arc', ['arc', 'value']), value],
  from: (v) => ({
    gradientMode: v.mode,
    value: Number(v.value),
    thickness: 20,
    gradientStops: [
      { offset: 0, color: 'var(--war-color-success)' },
      { offset: 0.5, color: 'var(--war-color-warning)' },
      { offset: 1, color: 'var(--war-color-danger)' },
    ],
  }),
});

export const f08 = gauge({
  id: 'GAUG-A02-F08',
  title: 'Target markers and threshold pins',
  expected: 'Line, dot and triangle markers sit at their values.',
  controls: [choice('shape', 'Shape', 'triangle', ['line', 'dot', 'triangle'])],
  from: (v) => ({
    markers: [
      { value: 75, label: 'Target', shape: v.shape },
      {
        value: 90,
        label: 'Limit',
        shape: v.shape,
        color: 'var(--war-color-danger)',
      },
    ],
  }),
});

export const f09 = gauge({
  id: 'GAUG-A02-F09',
  title: 'Peak high-water mark',
  expected: 'The red mark keeps the highest value, then holds or decays.',
  props: { value: 30, showPeak: true },
  controls: [
    choice('hold', 'Hold ms', '0', ['0', '1000']),
    choice('decay', 'Decay per second', '20', ['0', '20', '80']),
  ],
  from: (v) => ({
    peakHoldDuration: Number(v.hold),
    peakDecayRate: Number(v.decay),
  }),
  setup(c) {
    setters(c, 90, 30);
    c.button('resetPeak()', () => c.element.resetPeak());
  },
});

export const f10 = gauge({
  id: 'GAUG-A02-F10',
  title: 'Logarithmic and custom scales',
  expected: 'On a log scale each decade takes the same arc length.',
  props: { min: 1, max: 1000, majorTickInterval: 333, label: 'Requests' },
  controls: [
    choice('scale', 'Scale', 'log', ['linear', 'log', 'square root']),
    choice('value', 'Value', '10', ['1', '10', '100', '1000']),
  ],
  from: (v) => ({
    value: Number(v.value),
    ...(v.scale === 'square root'
      ? {
          scaleFn: (n: number, min: number, max: number) =>
            Math.sqrt((n - min) / (max - min)),
          invertScaleFn: (r: number, min: number, max: number) =>
            min + r * r * (max - min),
        }
      : { scale: v.scale }),
  }),
});

export const f11 = gauge({
  id: 'GAUG-A02-F11',
  title: 'Needle with cap and tail',
  expected: 'The needle points at the value in the chosen shape.',
  controls: [
    choice('shape', 'Shape', 'tapered', [
      'tapered',
      'line',
      'arrow',
      'triangle',
    ]),
    choice('length', 'Length', '0.85', ['0.6', '0.85', '1']),
    choice('tail', 'Tail', '14', ['0', '14', '28']),
    choice('cap', 'Cap radius', '6', ['3', '6', '10']),
  ],
  from: (v) => ({
    showNeedle: true,
    needleShape: v.shape,
    needleLength: Number(v.length),
    needleTailLength: Number(v.tail),
    needleCapRadius: Number(v.cap),
    thickness: 6,
    showValue: false,
  }),
});

export const f12 = gauge({
  id: 'GAUG-A02-F12',
  title: 'Rim knob and progress dot',
  expected: 'A knob rides the end of the fill.',
  controls: [
    choice('radius', 'Radius', '11', ['6', '11', '16']),
    choice('border', 'Border', '3', ['1', '3', '6']),
    check('colored', 'Coloured', false),
  ],
  from: (v) => ({
    showThumb: true,
    thumbRadius: Number(v.radius),
    thumbBorderWidth: Number(v.border),
    thumbColor: v.colored ? 'var(--war-color-warning)' : '',
  }),
});

export const f13 = gauge({
  id: 'GAUG-A02-F13',
  title: 'Secondary sub-value indicator',
  expected: 'A second value shows as an inner arc, needle or marker.',
  controls: [choice('kind', 'Kind', 'arc', ['arc', 'needle', 'marker'])],
  from: (v) => ({
    subValue: 52,
    subValueType: v.kind,
    subValueLabel: 'Last week 52',
    sublabel: 'Last week 52',
  }),
  setup: (c) => void watch(c, 'Values', () => `value 68, subValue 52`),
});
