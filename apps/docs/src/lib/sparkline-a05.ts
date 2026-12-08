import {
  check,
  choice,
  mirror,
  mixed,
  sample,
  spark,
} from './sparkline-example.js';
import type { WarSparkline } from '@warlockcode/warui';

const tree = (element: WarSparkline) => {
  const plot = element.shadowRoot!.querySelector('[part="plot"]')!;
  if (plot.getAttribute('aria-hidden') === 'true')
    return 'not in the accessibility tree';
  const id = plot.getAttribute('aria-describedby');
  const description = id
    ? element.shadowRoot!.getElementById(id)!.textContent!.trim()
    : '';
  return `role=${plot.getAttribute('role')}\nname="${plot.getAttribute('aria-label')}"\ndescription="${description}"`;
};

export const f01 = spark({
  id: 'SPAR-A05-F01',
  title: 'Image role with text alternative',
  expected:
    'The inspector shows one image with the name and description you choose.',
  controls: [
    {
      name: 'label',
      label: 'Label',
      type: 'text',
      default: 'Revenue, last 10 days',
    },
    {
      name: 'description',
      label: 'Description',
      type: 'text',
      default: 'Grows from 12 to 35.',
    },
  ],
  from: (v) => ({ label: v.label, description: v.description }),
  setup({ element, panel }) {
    mirror([element], panel('Accessibility tree'), () => tree(element));
  },
});

export const f02 = spark({
  id: 'SPAR-A05-F02',
  title: 'Generated trend summary',
  expected:
    'The sentence follows the data and the chosen parts; a function can replace it.',
  controls: [
    choice('summaryParts', 'Parts', 'direction extremes last', [
      'direction extremes last',
      'direction',
      'count last',
    ]),
    choice('data', 'Data', 'rising', ['rising', 'falling']),
    check('custom', 'Custom function'),
  ],
  from: (v) => ({
    summary: true,
    summaryParts: v.summaryParts,
    data: v.data === 'rising' ? sample : [...sample].reverse(),
    summaryFn: v.custom
      ? (points: unknown[]) => `${points.length} readings recorded.`
      : undefined,
  }),
  setup({ element, panel }) {
    mirror([element], panel('Summary'), () => element.getSummary());
  },
});

export const f03 = spark({
  id: 'SPAR-A05-F03',
  title: 'Decorative mode',
  expected:
    'Decorative removes the chart from the accessibility tree and the tab order.',
  controls: [check('decorative', 'Decorative', true)],
  from: (v) => ({ decorative: v.decorative, label: 'Trend' }),
  setup({ element, panel, button }) {
    const refresh = mirror(
      [element],
      panel('Accessibility tree'),
      () => `${tree(element)}\ntab stop: ${element.tabIndex === 0}`,
    );
    button('Toggle', async () => {
      element.decorative = !element.decorative;
      await element.updateComplete;
      refresh();
    });
  },
});

export const f04 = spark({
  id: 'SPAR-A05-F04',
  title: 'Keyboard navigation through points',
  expected:
    'Arrows move one point, Home and End jump, Tab leaves; each move is logged.',
  controls: [
    check('focusable', 'Focusable', true),
    check('wrap', 'Wrap around'),
  ],
  from: (v) => ({ focusable: v.focusable, wrap: v.wrap }),
  setup({ element, log }) {
    element.addEventListener('war-active-change', (e) => {
      const d = (
        e as CustomEvent<{ index: number; point: { value: number } | null }>
      ).detail;
      if (d.point) log(`point ${d.index + 1}: ${d.point.value}`);
    });
  },
});

export const f05 = spark({
  id: 'SPAR-A05-F05',
  title: 'Visible focus indicator',
  expected:
    'Focus the chart: the ring is visible on every theme and its size is a token.',
  controls: [
    choice('theme', 'Theme', 'dark', ['light', 'dark', 'high-contrast']),
    choice('width', 'Ring width', '2px', ['2px', '4px']),
  ],
  from: (v) => ({ theme: v.theme }),
  setup({ element, values }) {
    element.style.setProperty(
      '--war-sparkline-focus-width',
      String(values.width),
    );
  },
});

export const f06 = spark({
  id: 'SPAR-A05-F06',
  title: 'Point value announcements',
  expected:
    'Each move adds a short message; fast repeats are merged into the last one.',
  controls: [
    choice('announce', 'Verbosity', 'full', ['off', 'value', 'full']),
    choice('announceDelay', 'Merge window (ms)', '300', ['0', '300', '1000']),
  ],
  from: (v) => ({
    announce: v.announce,
    announceDelay: Number(v.announceDelay),
  }),
  setup({ element, log, button }) {
    const live = element.shadowRoot!.querySelector('[part="announcer"]')!;
    new MutationObserver(() => log(live.textContent ?? '')).observe(live, {
      childList: true,
      characterData: true,
      subtree: true,
    });
    button('Five fast moves', () => {
      for (let i = 0; i < 5; i++) element.setActive(i);
    });
  },
});

export const f07 = spark({
  id: 'SPAR-A05-F07',
  title: 'Data table fallback',
  expected:
    'The toggle swaps the chart for a table with the same windowed points.',
  controls: [
    check('tableView', 'Start as table'),
    choice('windowSize', 'Window', '5', ['0', '5']),
  ],
  from: (v) => ({
    tableToggle: true,
    tableView: v.tableView,
    windowSize: Number(v.windowSize),
    label: 'Orders',
  }),
});

export const f08 = spark({
  id: 'SPAR-A05-F08',
  title: 'High contrast and forced colours',
  expected:
    'Forced mode uses system colors with heavier strokes; the OS setting is also honored.',
  controls: [
    choice('contrastMode', 'Mode', 'forced', ['auto', 'more', 'forced']),
  ],
  from: (v) => ({ contrastMode: v.contrastMode, type: 'area', showEnd: true }),
});

export const f09 = spark({
  id: 'SPAR-A05-F09',
  title: 'Reduced motion',
  expected:
    'Updates fade in unless motion is none or the system asks to reduce motion.',
  controls: [choice('motion', 'Motion', 'auto', ['auto', 'full', 'none'])],
  from: (v) => ({ motion: v.motion }),
  setup({ element, button, panel }) {
    const out = panel('Animation');
    const show = () => {
      const data = element.shadowRoot!.querySelector('[part="data"]')!;
      out.textContent = `animation-name: ${getComputedStyle(data).animationName}`;
    };
    show();
    button('Update data', async () => {
      element.append(Math.round(Math.random() * 40));
      await element.whenIdle();
      show();
    });
  },
});

export const f10 = spark({
  id: 'SPAR-A05-F10',
  title: 'Non-colour encodings',
  expected:
    'Series get distinct dashes and markers; wins and losses get different symbols.',
  controls: [check('encodings', 'Encodings', true)],
  from: (v) => ({
    encodings: v.encodings,
    series: [
      { name: 'A', data: [3, 6, 4, 8] },
      { name: 'B', data: [7, 4, 6, 3] },
    ],
  }),
  setup({ add, values }) {
    add({ type: 'winLoss', data: mixed, encodings: values.encodings });
  },
});

export const f11 = spark({
  id: 'SPAR-A05-F11',
  title: 'Keyboard and touch tooltip parity',
  expected:
    'The tooltip opens by hover, focus or tap, closes with Escape and stays on screen.',
  controls: [
    choice('tooltipTrigger', 'Triggers', 'hover focus tap', [
      'hover focus tap',
      'focus',
      'tap',
    ]),
    choice('tooltipDismiss', 'Auto close', '0', ['0', '2000']),
  ],
  from: (v) => ({
    tooltipTrigger: v.tooltipTrigger,
    tooltipDismiss: Number(v.tooltipDismiss),
  }),
});

export const f12 = spark({
  id: 'SPAR-A05-F12',
  title: 'Sonification of the series',
  expected:
    'The play button produces a tone that rises and falls with the data; stop ends it.',
  controls: [
    choice('sonifySpeed', 'Points per second', '6', ['3', '6', '12']),
    choice('range', 'Pitch range', 'wide', ['narrow', 'wide']),
  ],
  from: (v) => ({
    sonify: true,
    sonifySpeed: Number(v.sonifySpeed),
    sonifyRange: v.range === 'wide' ? [220, 880] : [330, 550],
  }),
});
