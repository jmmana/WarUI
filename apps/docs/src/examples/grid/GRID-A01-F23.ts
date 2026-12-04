import { createViewportModel, type ScrollAlign } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';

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
    'scrollToRow lands correctly for each alignment. Restore returns to the saved row after row heights change. The grid writes only the configured container.',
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
    const doc = target.ownerDocument;
    const ids = Array.from({ length: COUNT }, (_, i) => String(i));
    let tall = false;
    const heightOf = (id: string) => (tall && Number(id) % 2 === 0 ? 48 : 24);
    const box = doc.createElement('div');
    box.tabIndex = 0;
    box.setAttribute('role', 'region');
    box.setAttribute('aria-label', 'Rows');
    box.style.cssText = 'height:200px;overflow:auto;position:relative';
    const spacer = doc.createElement('div');
    const win = doc.createElement('div');
    win.style.cssText = 'position:absolute;left:0;right:0';
    box.append(spacer, win);
    const info = doc.createElement('pre');
    info.setAttribute('role', 'status');
    const model = createViewportModel({
      getRowIds: () => ids,
      rowHeight: heightOf,
      prefersReducedMotion: () =>
        doc.defaultView?.matchMedia('(prefers-reduced-motion: reduce)')
          .matches ?? false,
    });
    let saved = model.save();
    const paint = () => {
      const v = model.getViewport();
      info.textContent = JSON.stringify(v);
      const first = Number(v.anchorRowId ?? 0);
      let before = 0;
      let total = 0;
      for (const id of ids) {
        if (Number(id) === first) before = total;
        total += heightOf(id);
      }
      spacer.style.height = `${total}px`;
      win.style.top = `${before}px`;
      win.replaceChildren(
        ...ids.slice(first, first + 12).map((id) => {
          const row = doc.createElement('div');
          row.style.height = `${heightOf(id)}px`;
          row.textContent = `Row ${id}`;
          return row;
        }),
      );
    };
    model.on(paint);
    box.addEventListener('scroll', () => model.notifyScroll());
    model.attach({
      getScrollTop: () => box.scrollTop,
      setScrollTop: (top, behavior) => box.scrollTo({ top, behavior }),
      getHeight: () => box.clientHeight,
    });
    target.append(
      action(doc, 'Scroll to row', () =>
        model.scrollToRow(
          String(values.rowId ?? 0),
          String(values.align ?? 'start') as ScrollAlign,
        ),
      ),
      action(doc, 'Save viewport', () => (saved = model.save())),
      action(doc, 'Toggle row heights', () => {
        tall = !tall;
        paint();
      }),
      action(doc, 'Restore viewport', () => model.restore(saved)),
      info,
      box,
    );
    paint();
  },
} satisfies Example;
