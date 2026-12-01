import type { Example } from '../../lib/examples.js';
import {
  drawFrames,
  numberInput,
  resolveColumnTracks,
  rowsHeight,
  rowsOf,
  selectInput,
  type DemoItem,
  type TrackDefinition,
} from '../../lib/dashboard-demo.js';

const source = `import { resolveColumnTracks } from '@warlockcode/warui-core';

const resolved = resolveColumnTracks(
  [{ px: 240 }, { fr: 1, min: 180 }, { fr: 1, min: 180 }],
  {
    width: container.clientWidth,
    gap: 8,
    trackOverflow: 'scroll', // or 'compress'
  },
);

// 'scroll' keeps the minimums: resolved.scrollWidth is the sum of the
// minimums (+ gutters + padding) and the container scrolls horizontally.
// 'compress' shrinks fr tracks below their minimum first and the fixed
// tracks last.
inner.style.width = resolved.scrollWidth + 'px';
`;

interface TrackRow {
  kind: 'px' | 'fr';
  value: number;
  min: number | undefined;
  max: number | undefined;
}

const items: DemoItem[] = [
  { id: 'watchlist', label: 'Watchlist', x: 0, y: 0, w: 1, h: 3 },
  { id: 'chart-a', label: 'Chart A', x: 1, y: 0, w: 1, h: 2 },
  { id: 'chart-b', label: 'Chart B', x: 2, y: 0, w: 1, h: 2 },
  { id: 'volume', label: 'Volume', x: 1, y: 2, w: 2, h: 1 },
];

export default {
  featureId: 'DASH-A01-F09',
  title: 'Mixed fixed and fractional tracks with width bounds',
  description:
    'Tracks can be fixed pixel widths or fr weights, each with optional min and max. Fixed tracks are allocated first and the remaining space is shared across fr tracks within their bounds.',
  expectedBehavior:
    "Narrow the container below the sum of the minimums: 'scroll' keeps the minimums and shows a horizontal scrollbar, while 'compress' shrinks fr tracks below their minimum and compresses the fixed tracks last.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'columnTracks[].px',
      type: 'number',
      description:
        'Fixed track width in pixels. Cannot be combined with fr on the same track.',
    },
    {
      kind: 'Property',
      name: 'columnTracks[].min',
      type: 'number',
      description:
        'Minimum width in pixels. A track with min greater than max uses max = min and logs a warning.',
    },
    {
      kind: 'Property',
      name: 'columnTracks[].max',
      type: 'number',
      description:
        'Maximum width in pixels. Space a capped track cannot take is redistributed, in at most N passes for N tracks.',
    },
    {
      kind: "Property",
      name: 'trackOverflow',
      type: "'scroll' | 'compress'",
      description:
        "Used when fixed widths plus fr minimums exceed the container. 'scroll' (default) keeps the minimums and widens the content. 'compress' shrinks fr tracks first and fixed tracks last.",
    },
    {
      kind: 'Property',
      name: 'ResolvedTracks.scrollWidth',
      type: 'number',
      description:
        "Content width in 'scroll' mode: the sum of the minimums plus gutters and padding.",
    },
    {
      kind: 'Property',
      name: 'ResolvedTracks.iterations',
      type: 'number',
      description: 'Number of redistribution passes; never more than the number of fr tracks.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript module for Blazor interop\n' + source,
  },
  render(target) {
    const doc = target.ownerDocument;
    const layout = { rowHeight: 40, gap: 8, padding: 0 };
    const rows: TrackRow[] = [
      { kind: 'px', value: 240, min: undefined, max: undefined },
      { kind: 'fr', value: 1, min: 180, max: undefined },
      { kind: 'fr', value: 1, min: 180, max: undefined },
    ];
    const state = {
      width: 640,
      overflow: 'scroll' as 'scroll' | 'compress',
    };

    const frame = doc.createElement('div');
    frame.setAttribute('role', 'region');
    frame.setAttribute('aria-label', 'Dashboard scroll area');
    frame.style.cssText = 'overflow-x:auto;overflow-y:hidden;margin-block:1rem';
    const inner = doc.createElement('div');
    inner.style.cssText = 'position:relative';
    frame.append(inner);
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-label', 'Track sizing');
    const warnings = doc.createElement('p');
    warnings.setAttribute('role', 'alert');
    warnings.hidden = true;

    const definitions = (): TrackDefinition[] =>
      rows.map((row) => {
        const track: TrackDefinition =
          row.kind === 'px' ? { px: row.value } : { fr: row.value };
        if (row.min !== undefined) track.min = row.min;
        if (row.max !== undefined) track.max = row.max;
        return track;
      });

    const update = (): void => {
      const messages: string[] = [];
      const resolved = resolveColumnTracks(definitions(), {
        width: state.width,
        gap: layout.gap,
        padding: layout.padding,
        trackOverflow: state.overflow,
        warn: (w) => messages.push(w.message),
      });
      frame.style.inlineSize = `${state.width}px`;
      const scrolls = resolved.overflow && state.overflow === 'scroll';
      if (scrolls) frame.tabIndex = 0;
      else frame.removeAttribute('tabindex');
      inner.style.width = `${resolved.scrollWidth}px`;
      inner.style.height = `${rowsHeight(rowsOf(items), layout)}px`;
      drawFrames(doc, inner, resolved, items, layout);
      status.textContent = `Widths: ${resolved.widths
        .map((w) => w.toFixed(1))
        .join(', ')} px. Scroll width: ${resolved.scrollWidth.toFixed(1)} px of ${state.width} px. ${
        scrolls ? 'Scrolling.' : 'No scrolling.'
      } Passes: ${resolved.iterations}.`;
      warnings.hidden = messages.length === 0;
      warnings.textContent = messages.join(' ');
    };

    const editor = doc.createElement('div');
    rows.forEach((row, index) => {
      const line = doc.createElement('div');
      const bound = (
        label: string,
        key: 'min' | 'max',
      ): HTMLLabelElement =>
        numberInput(
          doc,
          label,
          row[key],
          (next) => {
            row[key] = next;
            update();
          },
          { min: 0 },
        );
      line.append(
        numberInput(
          doc,
          `Track ${index + 1} ${row.kind === 'px' ? 'width (px)' : 'weight (fr)'}`,
          row.value,
          (next) => {
            if (next === undefined) return;
            row.value = next;
            update();
          },
          { min: 0, step: row.kind === 'fr' ? 0.1 : 1 },
        ),
        bound(`Track ${index + 1} min`, 'min'),
        bound(`Track ${index + 1} max`, 'max'),
      );
      editor.append(line);
    });

    target.append(
      numberInput(
        doc,
        'Container width (px)',
        state.width,
        (next) => {
          if (next === undefined) return;
          state.width = next;
          update();
        },
        { min: 200, max: 1000, step: 10 },
        'range',
      ),
      selectInput(
        doc,
        'Track overflow',
        [
          { value: 'scroll', label: 'scroll' },
          { value: 'compress', label: 'compress' },
        ],
        state.overflow,
        (value) => {
          state.overflow = value === 'compress' ? 'compress' : 'scroll';
          update();
        },
      ),
      editor,
      frame,
      status,
      warnings,
    );
    update();
  },
} satisfies Example;