import type { WarSparklineActiveDetail } from '@warlockcode/warui';
import { check, choice, mirror, sample, spark } from './sparkline-example.js';

const days = sample.map((value, i) => ({ y: value, label: `Day ${i + 1}` }));

export const f01 = spark({
  id: 'SPAR-A04-F01',
  title: 'Hover tooltip with value',
  expected:
    'Hover along the line: a tooltip follows the nearest point and leaves with the pointer.',
  props: { data: days },
});

export const f02 = spark({
  id: 'SPAR-A04-F02',
  title: 'Tooltip formatting and templates',
  expected: 'Hover to read the tooltip written by the template or function.',
  controls: [
    choice('format', 'Format', 'template', ['plain', 'template', 'function']),
  ],
  from: (v) => ({
    data: days,
    tooltipTemplate:
      v.format === 'template' ? '#{index} {label} = {value}' : '',
    tooltipFormat:
      v.format === 'function'
        ? (p: { value: number }) => `${p.value} orders`
        : undefined,
  }),
});

export const f03 = spark({
  id: 'SPAR-A04-F03',
  title: 'Crosshair and active point highlight',
  expected:
    'A crosshair and a ring follow the active point and hide when you leave.',
  controls: [
    choice('crosshair', 'Crosshair', 'both', ['none', 'x', 'y', 'both']),
  ],
  from: (v) => ({ crosshair: v.crosshair }),
});

export const f04 = spark({
  id: 'SPAR-A04-F04',
  title: 'Click and select events',
  expected:
    'Clicking a point logs index and value; empty space logs a background click.',
  controls: [check('interactive', 'Interactive', true)],
  from: (v) => ({
    interactive: v.interactive,
    data: [
      [0, 4],
      [1, 9],
      [8, 6],
      [10, 12],
    ],
  }),
});

export const f05 = spark({
  id: 'SPAR-A04-F05',
  title: 'Keyboard point exploration',
  expected:
    'Focus the chart, then use the arrows, Home and End; the value is announced.',
  props: { data: days, announce: 'full' },
  setup({ element, panel }) {
    const out = panel('Announcement');
    const live = element.shadowRoot!.querySelector('[part="announcer"]')!;
    new MutationObserver(() => (out.textContent = live.textContent)).observe(
      live,
      { childList: true, characterData: true, subtree: true },
    );
  },
});

export const f06 = spark({
  id: 'SPAR-A04-F06',
  title: 'Disable interaction mode',
  expected:
    'When off there is no tooltip and no tab stop; the label is still read.',
  controls: [check('interactive', 'Interactive')],
  from: (v) => ({
    interactive: v.interactive,
    label: 'Weekly orders',
    summary: true,
  }),
  setup({ element, panel }) {
    mirror([element], panel('Tab stop'), () =>
      element.tabIndex === 0 ? 'focusable' : 'not focusable',
    );
  },
});

const three = [
  { name: 'North', data: [4, 8, 6, 9] },
  { name: 'South', data: [7, 5, 9, 4], color: 'var(--war-color-primary)' },
  { name: 'East', data: [2, 3, 4, 6], color: 'var(--war-color-danger)' },
];

export const f07 = spark({
  id: 'SPAR-A04-F07',
  title: 'Multi-series tooltip coordination',
  expected: 'One tooltip lists every series at the hovered position.',
  controls: [check('east', 'Include East', true)],
  from: (v) => ({
    series: three.map((s) =>
      s.name === 'East' ? { ...s, tooltip: v.east } : s,
    ),
  }),
});

export const f08 = spark({
  id: 'SPAR-A04-F08',
  title: 'Tooltip placement and collision',
  expected:
    'Near an edge the tooltip flips or shifts to stay inside the dashed box.',
  controls: [
    choice('tooltipPlacement', 'Preferred side', 'auto', [
      'auto',
      'top',
      'bottom',
      'start',
      'end',
    ]),
  ],
  from: (v) => ({
    tooltipPlacement: v.tooltipPlacement,
    data: days,
    tooltipTemplate: '{label}: {value} units',
  }),
  setup({ element, doc, target }) {
    const box = doc.createElement('div');
    box.style.cssText = 'border:1px dashed;padding:0';
    box.append(element);
    target.append(box);
    element.tooltipBoundary = box;
  },
});

export const f09 = spark({
  id: 'SPAR-A04-F09',
  title: 'Touch scrubbing',
  expected:
    'Drag a finger (or press the button to send a touch drag): the point follows it.',
  props: { data: days, tooltipDismiss: 2000 },
  setup({ element, button, doc, panel }) {
    const out = panel('Active index');
    element.addEventListener(
      'war-active-change',
      (e) =>
        (out.textContent = String(
          (e as CustomEvent<WarSparklineActiveDetail>).detail.index,
        )),
    );
    button('Simulate touch drag', () => {
      const plot =
        element.shadowRoot!.querySelector<HTMLElement>('[part="plot"]')!;
      const rect = plot.getBoundingClientRect();
      const view = doc.defaultView!;
      const send = (type: string, ratio: number) =>
        plot.dispatchEvent(
          new view.PointerEvent(type, {
            pointerType: 'touch',
            pointerId: 1,
            clientX: rect.left + rect.width * ratio,
            clientY: rect.top + 5,
            bubbles: true,
          }),
        );
      plot.setPointerCapture = () => {};
      plot.hasPointerCapture = () => true;
      send('pointerdown', 0.1);
      [0.3, 0.5, 0.7].forEach((ratio, i) =>
        view.setTimeout(() => send('pointermove', ratio), (i + 1) * 250),
      );
      view.setTimeout(() => send('pointerup', 0.7), 1000);
    });
  },
});

export const f10 = spark({
  id: 'SPAR-A04-F10',
  title: 'Linked highlighting across sparklines',
  expected:
    'Hovering or arrowing one chart highlights the same index in the grouped ones.',
  controls: [check('linked', 'Link the third chart', true)],
  from: () => ({ group: 'regions' }),
  setup({ add, values }) {
    add({ group: 'regions', data: [...sample].reverse() });
    add({
      group: values.linked ? 'regions' : '',
      data: sample.map((v) => v % 13),
    });
  },
});

function stream({
  element,
  doc,
  panel,
}: {
  element: import('@warlockcode/warui').WarSparkline;
  doc: Document;
  panel: (l: string) => HTMLOutputElement;
}) {
  const out = panel('Last value');
  const view = doc.defaultView!;
  let tick = 0;
  const timer = view.setInterval(() => {
    if (!element.isConnected) return view.clearInterval(timer);
    element.append(Math.round(20 + Math.sin(tick++ / 2) * 10));
    out.textContent = String(element.shownPoints.at(-1)?.y);
  }, 400);
}

export const f11 = spark({
  id: 'SPAR-A04-F11',
  title: 'Pause streaming on interact',
  expected:
    'While you hover, the stream freezes; the held points arrive when you leave.',
  controls: [check('pauseOnInteract', 'Pause on interact', true)],
  from: (v) => ({
    pauseOnInteract: v.pauseOnInteract,
    streaming: true,
    windowSize: 20,
  }),
  setup: stream,
});

export const f12 = spark({
  id: 'SPAR-A04-F12',
  title: 'External tooltip and details slot',
  expected:
    'The built-in tooltip is off and your panel follows the active point.',
  props: { data: days, tooltip: false },
  setup({ element, panel }) {
    const out = panel('Details');
    out.textContent = 'Hover or focus the chart';
    element.addEventListener('war-active-change', (e) => {
      const { point } = (e as CustomEvent<WarSparklineActiveDetail>).detail;
      out.textContent = point
        ? `${point.label}: ${point.value}`
        : 'Nothing active';
    });
  },
  code: "element.addEventListener('war-active-change', (e) => render(e.detail.point));",
});
