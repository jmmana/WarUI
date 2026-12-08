import { createViewportModel, type ScrollAlign } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';

const source = `const viewport = createViewportModel({ getRowIds, rowHeight: (id) => heightOf(id) });
viewport.scrollToRow('1200', 'center'); // queued until attach()
viewport.attach({ getScrollTop, setScrollTop, getHeight });
const saved = viewport.save();          // { anchorRowId, offset }
viewport.restore(saved);                // by row id, not pixels`;

const COUNT = 50_000;

export default {
  featureId: 'GRID-A01-F23',
  title: 'Scroll ownership and viewport state',
  description:
    'The core stores a logical viewport (row id anchor and offset); the renderer owns the scroll container.',
  expectedBehavior:
    'scrollToRow lands correctly for each alignment. Restore returns to the saved row after the row height changes. The grid writes only the configured container.',
  controls: [
    {
      name: 'rowId',
      label: 'Scroll to row id',
      type: 'number',
      default: 25000,
      min: 0,
      max: COUNT - 1,
    },
    {
      name: 'align',
      label: 'Align',
      type: 'select',
      default: 'start',
      options: [
        { value: 'start', label: 'Start' },
        { value: 'center', label: 'Center' },
        { value: 'end', label: 'End' },
        { value: 'nearest', label: 'Nearest' },
      ],
    },
  ],
  api: [
    {
      kind: 'Function',
      name: 'createViewportModel',
      description: 'Creates the logical viewport model.',
    },
    {
      kind: 'Method',
      name: 'scrollToRow',
      description: 'Scrolls a row id into view with an alignment.',
    },
    {
      kind: 'Method',
      name: 'save',
      description: 'Returns the logical viewport.',
    },
    { kind: 'Method', name: 'restore', description: 'Restores by row id.' },
    {
      kind: 'Event',
      name: 'viewport:changed',
      description: 'Coalesced to one call per animation frame.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target, values) {
    const grid = createPeopleGrid(COUNT);
    const demo = mountGridDemo(target, { grid, height: 340 });
    const scroller = demo.view.gridElement;
    const win = target.ownerDocument.defaultView;
    const rowHeight = () =>
      parseFloat(
        getComputedStyle(demo.view.element).getPropertyValue('--wg-row-h'),
      ) || 34;
    const headerHeight = 40;
    const info = demo.output('Viewport', '', 'Logical viewport');
    const model = createViewportModel({
      getRowIds: () => grid.getVisibleRows().map((row) => String(row.id)),
      rowHeight,
      prefersReducedMotion: () =>
        win?.matchMedia('(prefers-reduced-motion: reduce)').matches ?? false,
    });
    let saved = model.save();
    const paint = () => {
      info.value = JSON.stringify(model.getViewport());
    };
    model.on(paint);
    scroller.addEventListener('scroll', () => model.notifyScroll());
    // The sticky header takes the first pixels of the scroll container.
    model.attach({
      getScrollTop: () => scroller.scrollTop,
      setScrollTop: (top, behavior) => scroller.scrollTo({ top, behavior }),
      getHeight: () => scroller.clientHeight - headerHeight,
    });
    let tall = false;
    demo.button('Scroll to row', () =>
      model.scrollToRow(
        String(values.rowId ?? 0),
        String(values.align ?? 'start') as ScrollAlign,
      ),
    );
    demo.button('Save viewport', () => {
      saved = model.save();
    });
    demo.button('Toggle row heights', () => {
      tall = !tall;
      demo.root.style.setProperty('--war-grid-row-height', tall ? '48px' : '');
      demo.refresh();
      paint();
    });
    demo.button('Restore viewport', () => model.restore(saved));
    paint();
  },
} satisfies Example;
