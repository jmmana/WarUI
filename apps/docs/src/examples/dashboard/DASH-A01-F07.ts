import type { Example } from '../../lib/examples.js';
import {
  actionButton,
  checkbox,
  colorInput,
  drawFrames,
  forcedColorsCss,
  observeWidth,
  resolveColumnTracks,
  resolveGridOverlay,
  rowsHeight,
  rowsOf,
  type DemoItem,
  type ResolvedTracks,
} from '../../lib/dashboard-demo.js';

const source = `import { resolveColumnTracks, resolveGridOverlay } from '@warlockcode/warui-core';

const resolved = resolveColumnTracks(Array(12).fill('1fr'), {
  width: container.clientWidth,
  gap: 16,
  padding: 8,
});

// Pure: reads widths, never resolves a layout.
const overlay = resolveGridOverlay({
  showGrid: true,
  gridOverlay: { color: '#2563eb', showRowLines: true },
  columnWidths: resolved.widths,
  gap: 16,
  padding: 8,
  rowHeight: 40,
  contentHeight: 152,
});

if (overlay) {
  for (const [name, value] of Object.entries(overlay.attributes)) {
    guide.setAttribute(name, value);
  }
  for (const [name, value] of Object.entries(overlay.style)) {
    guide.style.setProperty(name, value);
  }
}
`;

export default {
  featureId: 'DASH-A01-F07',
  title: 'Grid guide overlay',
  description:
    'An optional overlay draws column tracks, row lines and gutters behind the items, so you can verify alignment while tuning gap and row height.',
  expectedBehavior:
    'Column tracks align exactly with item edges at every container width. The overlay extends to the content height plus one empty row. Toggling the overlay never resolves the layout again: the resolution counter only changes when the container is resized.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'showGrid',
      type: 'boolean',
      description:
        'Turns the overlay on. When false or omitted, resolveGridOverlay returns null. Default: false.',
    },
    {
      kind: 'Property',
      name: 'gridOverlay.color',
      type: 'string',
      description:
        'Any plain CSS colour. Values containing ";", braces, "<", ">" or url() throw a RangeError.',
    },
    {
      kind: 'Property',
      name: 'gridOverlay.showRowLines',
      type: 'boolean',
      description:
        'Draws a line at the top and the bottom of every row. Default: true.',
    },
    {
      kind: 'Property',
      name: 'gridOverlay.showInForcedColors',
      type: 'boolean',
      description:
        'Keeps the overlay visible under forced-colors. Default: false (hidden).',
    },
    {
      kind: 'Function',
      name: 'resolveGridOverlay',
      type: '(options: GridOverlayOptions) => GridOverlay | null',
      description:
        'Returns attributes, a CSS property record and the track edges. It draws everything with CSS gradients on one element, so 48+ columns need no extra DOM nodes.',
    },
    {
      kind: 'Function',
      name: 'forcedColorsCss',
      type: '(selector: string, overlay: GridOverlay) => string',
      description:
        'Returns a forced-colors media rule that hides the overlay, or an empty string when it was explicitly enabled.',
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
    const columns = 12;
    const layout = { rowHeight: 40, gap: 16, padding: 8 };
    const tracks = Array.from({ length: columns }, () => '1fr');
    const items: DemoItem[] = [
      { id: 'revenue', label: 'Revenue', x: 0, y: 0, w: 4, h: 2 },
      { id: 'orders', label: 'Orders', x: 4, y: 0, w: 4, h: 1 },
      { id: 'users', label: 'Users', x: 8, y: 0, w: 4, h: 1 },
      { id: 'traffic', label: 'Traffic', x: 4, y: 1, w: 8, h: 2 },
      { id: 'alerts', label: 'Alerts', x: 0, y: 2, w: 4, h: 1 },
    ];
    const state = { showGrid: true, rowLines: true, color: '#2563eb' };
    let resolved: ResolvedTracks | undefined;
    let resolutions = 0;
    let edges: { left: number; right: number }[] = [];
    let styleAdded = false;

    const stage = doc.createElement('div');
    stage.style.cssText = 'position:relative;inline-size:100%;margin-block:1rem';
    const guide = doc.createElement('div');
    guide.dataset.overlay = 'true';
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-label', 'Overlay status');

    const contentHeight = rowsHeight(rowsOf(items), layout);
    stage.style.height = `${
      contentHeight + 2 * layout.padding + layout.rowHeight + layout.gap
    }px`;

    const paintOverlay = (): void => {
      if (!resolved) return;
      const overlay = resolveGridOverlay({
        showGrid: state.showGrid,
        gridOverlay: { color: state.color, showRowLines: state.rowLines },
        columnWidths: resolved.widths,
        gap: layout.gap,
        padding: layout.padding,
        rowHeight: layout.rowHeight,
        contentHeight,
      });
      guide.removeAttribute('style');
      let deviation = 'n/a';
      if (!overlay) {
        guide.hidden = true;
        guide.removeAttribute('aria-hidden');
      } else {
        guide.hidden = false;
        for (const [name, value] of Object.entries(overlay.attributes)) {
          guide.setAttribute(name, value);
        }
        for (const [name, value] of Object.entries(overlay.style)) {
          guide.style.setProperty(name, value);
        }
        if (!styleAdded) {
          const style = doc.createElement('style');
          style.textContent = forcedColorsCss('[data-overlay]', overlay);
          stage.append(style);
          styleAdded = true;
        }
        let max = 0;
        items.forEach((item, index) => {
          const frame = edges[index];
          const first = overlay.trackEdges[item.x];
          const last = overlay.trackEdges[item.x + item.w - 1];
          if (!frame || !first || !last) return;
          max = Math.max(
            max,
            Math.abs(frame.left - first.start),
            Math.abs(frame.right - last.end),
          );
        });
        deviation = `${max.toFixed(3)} px`;
      }
      status.textContent = `Layout resolutions: ${resolutions}. Max edge deviation: ${deviation}.`;
    };

    const resolveAndPaint = (width: number): void => {
      resolved = resolveColumnTracks(tracks, {
        width,
        gap: layout.gap,
        padding: layout.padding,
        columns,
        warn: () => {},
      });
      resolutions += 1;
      edges = drawFrames(doc, stage, resolved, items, layout);
      paintOverlay();
    };

    stage.append(guide);
    target.append(
      checkbox(doc, 'Show grid', state.showGrid, (checked) => {
        state.showGrid = checked;
        paintOverlay();
      }),
      checkbox(doc, 'Row lines', state.rowLines, (checked) => {
        state.rowLines = checked;
        paintOverlay();
      }),
      colorInput(doc, 'Overlay colour', state.color, (value) => {
        state.color = value;
        paintOverlay();
      }),
      actionButton(doc, 'Reset colour', () => {
        state.color = '#2563eb';
        paintOverlay();
      }),
      stage,
      status,
    );
    observeWidth(stage, resolveAndPaint);
  },
} satisfies Example;