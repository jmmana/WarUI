import type { Example } from '../../lib/examples.js';
import {
  actionButton,
  drawFrames,
  normalizePlacements,
  numberInput,
  observeWidth,
  removeTrackFromPlacements,
  resolveColumnTracks,
  rowsHeight,
  rowsOf,
  selectInput,
  type DemoItem,
} from '../../lib/dashboard-demo.js';

const source = `import { resolveColumnTracks, spanWidth } from '@warlockcode/warui-core';

const resolved = resolveColumnTracks(['2fr', '1fr', '1fr'], {
  width: 720,
  gap: 16,
  padding: 8,
});

console.log(resolved.columns); // 3, derived from the tracks
console.log(resolved.widths);  // available width x fr / sum(fr)
console.log(spanWidth(resolved, 1, 2)); // two tracks + one gutter

// Conflicting explicit columns log a warning and the tracks win:
resolveColumnTracks(['1fr', '1fr'], { width: 720, columns: 12 });
`;

const presets: Record<string, number[]> = {
  equal: [1, 1, 1],
  sidebar: [1, 3],
  golden: [1.618, 1],
};

const baseItems: DemoItem[] = [
  { id: 'map', label: 'Map', x: 0, y: 0, w: 1, h: 3 },
  { id: 'latency', label: 'Latency', x: 1, y: 0, w: 1, h: 1 },
  { id: 'errors', label: 'Errors', x: 2, y: 0, w: 1, h: 1 },
  { id: 'throughput', label: 'Throughput', x: 1, y: 1, w: 2, h: 2 },
];

export default {
  featureId: 'DASH-A01-F08',
  title: 'Fractional column tracks (fr units)',
  description:
    'Columns are weighted tracks such as 2fr 1fr 1fr instead of equal columns. Items keep integer track coordinates, so drag and drop stays discrete.',
  expectedBehavior:
    'Track widths update proportionally after gutters are subtracted. Items spanning several tracks sum the spanned track widths plus the internal gutters. Removing a track that items occupy normalizes those items into the remaining tracks.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'columnTracks',
      type: "(string | { fr?: number; px?: number; min?: number; max?: number })[]",
      description:
        "Track list, for example ['2fr', '1fr', '1fr']. At least one track is required; an invalid entry throws TrackSpecError with its path.",
    },
    {
      kind: 'Property',
      name: 'columnTracks[].fr',
      type: 'number',
      description:
        'Weight of a track. Width = availableWidth x fr / sum(fr). Zero is raised to 0.0001 with a warning.',
    },
    {
      kind: 'Property',
      name: 'columns (derived)',
      type: 'number',
      description:
        'Always equals columnTracks.length. A different explicit columns value logs a warning and is ignored.',
    },
    {
      kind: 'Function',
      name: 'resolveColumnTracks',
      type: '(tracks: TrackInput[], options: ResolveTracksOptions) => ResolvedTracks',
      description:
        'Returns widths, offsets, content width and warnings. Widths + gutters + padding equal the container width within 1px.',
    },
    {
      kind: 'Function',
      name: 'spanWidth',
      type: '(resolved, start: number, span: number) => number',
      description: 'Sum of the spanned track widths plus the internal gutters.',
    },
    {
      kind: 'Function',
      name: 'removeTrackFromPlacements',
      type: '(items, index: number, columns: number) => items',
      description:
        'Shifts, narrows or relocates items after a track was removed. Collisions that result are left to the collision model.',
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
    const layout = { rowHeight: 40, gap: 16, padding: 8 };
    let fr = [2, 1, 1];
    let items = normalizePlacements(baseItems, fr.length);
    let width = 720;
    let note = '';

    const list = doc.createElement('div');
    const stage = doc.createElement('div');
    stage.style.cssText = 'position:relative;inline-size:100%;margin-block:1rem';
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-label', 'Track widths');
    const warnings = doc.createElement('p');
    warnings.setAttribute('role', 'alert');
    warnings.hidden = true;

    const update = (): void => {
      const messages: string[] = [];
      const resolved = resolveColumnTracks(
        fr.map((value) => `${value}fr`),
        {
          width,
          gap: layout.gap,
          padding: layout.padding,
          warn: (w) => messages.push(w.message),
        },
      );
      drawFrames(doc, stage, resolved, items, layout);
      stage.style.height = `${
        rowsHeight(rowsOf(items), layout) + 2 * layout.padding
      }px`;
      status.textContent = `Widths: ${resolved.widths
        .map((w) => w.toFixed(2))
        .join(', ')} px. Total with gutters and padding: ${resolved.contentWidth.toFixed(2)} px of ${width} px.${note}`;
      warnings.hidden = messages.length === 0;
      warnings.textContent = messages.join(' ');
    };

    const rebuildEditor = (): void => {
      list.replaceChildren();
      fr.forEach((value, index) => {
        const row = doc.createElement('div');
        row.append(
          numberInput(
            doc,
            `Track ${index + 1} (fr)`,
            value,
            (next) => {
              if (next === undefined) return;
              fr[index] = next;
              note = '';
              update();
            },
            { min: 0, step: 0.1 },
          ),
          actionButton(doc, `Remove track ${index + 1}`, () => {
            if (fr.length === 1) return;
            const before = items;
            items = removeTrackFromPlacements(items, index, fr.length);
            const changed = items.filter(
              (item, i) =>
                item.x !== before[i]?.x || item.w !== before[i]?.w,
            ).length;
            fr = fr.filter((_, i) => i !== index);
            note = ` Normalized ${changed} item(s).`;
            rebuildEditor();
            update();
          }),
        );
        const remove = row.querySelector('button');
        if (remove && fr.length === 1) remove.disabled = true;
        list.append(row);
      });
    };

    target.append(
      selectInput(
        doc,
        'Preset',
        [
          { value: 'custom', label: 'Custom (2fr 1fr 1fr)' },
          { value: 'equal', label: 'Equal' },
          { value: 'sidebar', label: 'Sidebar' },
          { value: 'golden', label: 'Golden' },
        ],
        'custom',
        (name) => {
          fr = [...(presets[name] ?? [2, 1, 1])];
          items = normalizePlacements(baseItems, fr.length);
          note = '';
          rebuildEditor();
          update();
        },
      ),
      list,
      actionButton(doc, 'Add track', () => {
        fr = [...fr, 1];
        note = '';
        rebuildEditor();
        update();
      }),
      stage,
      status,
      warnings,
    );
    rebuildEditor();
    observeWidth(stage, (next) => {
      width = next;
      update();
    });
  },
} satisfies Example;