import {
  check,
  choice,
  mixed,
  part,
  sample,
  spark,
} from './sparkline-example.js';

export const f01 = spark({
  id: 'SPAR-A02-F01',
  title: 'Line sparkline',
  expected: 'A stroked path follows the data with the chosen width and color.',
  controls: [
    choice('strokeWidth', 'Width', '2', ['1', '2', '4']),
    choice('stroke', 'Stroke', 'currentColor', [
      'currentColor',
      'var(--war-color-primary)',
      'var(--war-color-danger)',
    ]),
  ],
  from: (v) => ({
    type: 'line',
    strokeWidth: Number(v.strokeWidth),
    stroke: v.stroke,
  }),
});

export const f02 = spark({
  id: 'SPAR-A02-F02',
  title: 'Area sparkline',
  expected: 'The area fills to the baseline, below it for negative values.',
  controls: [
    choice('fill', 'Fill', 'var(--war-color-primary)', [
      'var(--war-color-primary)',
      'var(--war-color-success)',
    ]),
  ],
  from: (v) => ({ type: 'area', data: mixed, fill: v.fill, baseline: 0 }),
});

export const f03 = spark({
  id: 'SPAR-A02-F03',
  title: 'Bar sparkline',
  expected: 'One bar per value; negative values hang below zero.',
  controls: [
    choice('barWidth', 'Bar width', '12', ['4', '12', '18']),
    choice('barGap', 'Gap', '1', ['1', '6']),
  ],
  from: (v) => ({
    type: 'bar',
    data: mixed,
    barWidth: Number(v.barWidth),
    barGap: Number(v.barGap),
  }),
});

export const f04 = spark({
  id: 'SPAR-A02-F04',
  title: 'Win/loss sparkline',
  expected:
    'All wins and losses have equal height; values inside the draw band are short ticks.',
  controls: [choice('drawBand', 'Draw band', '0', ['0', '1', '3'])],
  from: (v) => ({
    type: 'winLoss',
    data: [3, -9, 1, 0, 14, -1, 6, -4],
    threshold: 0,
    drawBand: Number(v.drawBand),
  }),
});

export const f05 = spark({
  id: 'SPAR-A02-F05',
  title: 'Column and discrete point styles',
  expected: 'column draws wide columns, points draws markers without a line.',
  controls: [choice('type', 'Type', 'points', ['column', 'points', 'bar'])],
  from: (v) => ({ type: v.type }),
});

export const f06 = spark({
  id: 'SPAR-A02-F06',
  title: 'Smooth and stepped curves',
  expected: 'The path becomes straight, curved or stepped.',
  controls: [
    choice('curve', 'Curve', 'smooth', ['linear', 'smooth', 'step']),
    choice('tension', 'Tension', '1', ['0.5', '1', '1.5']),
  ],
  from: (v) => ({ curve: v.curve, tension: Number(v.tension) }),
});

export const f07 = spark({
  id: 'SPAR-A02-F07',
  title: 'Stroke width and dash patterns',
  expected: 'The line and the area outline take the width and dash pattern.',
  controls: [
    choice('type', 'Type', 'line', ['line', 'area']),
    choice('strokeWidth', 'Width', '2', ['1', '2', '4']),
    choice('strokeDasharray', 'Dash', '6 3', ['none', '6 3', '1 4']),
  ],
  from: (v) => ({
    type: v.type,
    strokeWidth: Number(v.strokeWidth),
    strokeDasharray: v.strokeDasharray,
  }),
});

export const f08 = spark({
  id: 'SPAR-A02-F08',
  title: 'Positive and negative fill colours',
  expected:
    'Parts above zero use one color and parts below another, split exactly at zero.',
  controls: [choice('type', 'Type', 'line', ['line', 'bar'])],
  from: (v) => ({
    type: v.type,
    data: mixed,
    baseline: 0,
    positiveColor: 'var(--war-color-success)',
    negativeColor: 'var(--war-color-danger)',
  }),
});

export const f09 = spark({
  id: 'SPAR-A02-F09',
  title: 'Mini pie and bullet alternatives',
  expected:
    'pie shows shares; bullet shows the value against bands, comparative and target.',
  controls: [choice('type', 'Type', 'bullet', ['bullet', 'pie'])],
  from: (v) =>
    v.type === 'pie'
      ? { type: 'pie', data: [45, 30, 15, 10] }
      : {
          type: 'bullet',
          data: [68],
          max: 100,
          target: 80,
          comparative: 55,
          bands: [
            { from: 0, to: 50, color: 'var(--war-color-danger)' },
            { from: 50, to: 100, color: 'var(--war-color-success)' },
          ],
        },
});

export const f10 = spark({
  id: 'SPAR-A02-F10',
  title: 'Pixel-perfect alignment and crisp edges',
  expected:
    'Crisp mode switches the SVG to crispEdges; the canvas backend scales by the device pixel ratio.',
  controls: [
    check('crisp', 'Crisp', true),
    choice('renderer', 'Renderer', 'svg', ['svg', 'canvas']),
  ],
  from: (v) => ({ type: 'bar', crisp: v.crisp, renderer: v.renderer }),
  setup({ element, panel, doc }) {
    const out = panel('Rendering');
    const svg = element.shadowRoot!.querySelector('svg')!;
    const canvas = element.shadowRoot!.querySelector('canvas');
    out.textContent = canvas
      ? `canvas ${canvas.width}x${canvas.height} at ratio ${doc.defaultView!.devicePixelRatio}`
      : `shape-rendering: ${doc.defaultView!.getComputedStyle(svg).shapeRendering}`;
  },
});

export const f11 = spark({
  id: 'SPAR-A02-F11',
  title: 'Responsive redraw on container resize',
  expected: 'Drag the corner of the box: the chart redraws to the new size.',
  props: { size: '', showEnd: true },
  setup({ element, doc, target, panel }) {
    const box = doc.createElement('div');
    box.style.cssText =
      'resize:both;overflow:auto;inline-size:16rem;block-size:5rem;border:1px dashed';
    element.style.cssText += ';inline-size:100%;--war-sparkline-height:3rem';
    box.append(element);
    target.append(box);
    const out = panel('Drawing size');
    const view = doc.defaultView!;
    new view.ResizeObserver(() =>
      view.requestAnimationFrame(() => {
        out.textContent = element
          .shadowRoot!.querySelector('svg')!
          .getAttribute('viewBox');
      }),
    ).observe(box);
  },
});

export const f12 = spark({
  id: 'SPAR-A02-F12',
  title: 'SVG and canvas rendering backends',
  expected: 'Both backends draw the same picture from the same data.',
  controls: [
    choice('renderer', 'Renderer', 'canvas', ['svg', 'canvas', 'auto']),
  ],
  from: (v) => ({ renderer: v.renderer, type: 'area', data: sample }),
  setup({ element, panel }) {
    const canvas = element.shadowRoot!.querySelector('canvas');
    panel('Backend').textContent = canvas
      ? 'canvas element'
      : `${part(element, 'line').length} SVG line path`;
  },
});
