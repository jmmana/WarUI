import { expect, test } from 'vitest';
import {
  DiagramAsyncContent,
  DiagramOverlayManager,
  DiagramTooltipController,
  diagramAdornerBox,
  diagramConnectionHandles,
  diagramContextMenu,
  diagramContextText,
  diagramEdgeBend,
  diagramEdgeHandles,
  diagramInspectorCommit,
  diagramInspectorFields,
  diagramInspectorMixed,
  diagramInspectorSections,
  diagramMenuKey,
  diagramMenuOpenKey,
  diagramPopoverPlacement,
  diagramRenderWith,
  diagramResizeBy,
  diagramResizeHandles,
  diagramRotationFromPointer,
  diagramToolbarOverflow,
  diagramToolbarPosition,
  diagramTooltipA11y,
  diagramTouchProfile,
  type DiagramMenuItem,
  type InspectorField,
} from './contextual-ui.js';

test('tooltip controller', () => {
  const timers: { f: () => void; ms: number }[] = [];
  const c = new DiagramTooltipController({
    showDelay: 300,
    hideDelay: 50,
    set: (f, ms) => {
      timers.push({ f, ms });
      return timers.length;
    },
    clear: () => {},
  });
  c.event('enter');
  expect(c.state).toBe('pending');
  timers.at(-1)!.f();
  expect(c.state).toBe('visible');
  c.event('leave');
  c.hoverTooltip();
  expect(c.state).toBe('visible');
  c.event('leave');
  timers.at(-1)!.f();
  expect(c.state).toBe('hidden');
  c.event('focus');
  expect(c.state).toBe('hidden');
  const f = new DiagramTooltipController({
    trigger: 'focus',
    set: (fn) => {
      fn();
      return 1;
    },
    clear: () => {},
  });
  f.event('focus');
  expect(f.state).toBe('visible');
  f.dismiss();
  expect(f.state).toBe('hidden');
});
test('placement, templates, async, a11y', async () => {
  const t = { x: 100, y: 10, width: 50, height: 20 };
  const p = diagramPopoverPlacement(
    t,
    { width: 80, height: 30 },
    { width: 400, height: 300 },
    { side: 'top' },
  );
  expect(p).toMatchObject({ side: 'bottom', flipped: true, y: 38 });
  expect(
    diagramPopoverPlacement(
      t,
      { width: 80, height: 30 },
      { width: 400, height: 300 },
      { side: 'right' },
    ).x,
  ).toBe(158);
  expect(
    diagramPopoverPlacement(
      { x: 390, y: 100, width: 10, height: 10 },
      { width: 80, height: 30 },
      { width: 400, height: 300 },
      { side: 'bottom' },
    ).x,
  ).toBe(320);
  expect(
    diagramRenderWith(
      { n: 1 },
      {},
      (i) => `T${i.n}`,
      () => 'd',
    ),
  ).toBe('T1');
  expect(diagramRenderWith({ n: 1 }, {}, undefined, () => 'd')).toBe('d');
  let calls = 0;
  const a = new DiagramAsyncContent(() => {
    calls++;
    return Promise.resolve('hi');
  });
  await a.get('k');
  await a.get('k');
  expect(calls).toBe(1);
  expect(
    await new DiagramAsyncContent(() => Promise.reject(new Error('x'))).get(
      'k',
    ),
  ).toBeNull();
  expect(diagramTooltipA11y('tip', true).trigger['aria-describedby']).toBe(
    'tip',
  );
});
test('context menu and keyboard', () => {
  const items: DiagramMenuItem[] = [
    { id: 'a', label: 'A' },
    { id: 's', type: 'separator' },
    { id: 'b', label: 'B', disabled: true },
    { id: 'c', label: 'C', children: [{ id: 'c1' }, { id: 'c2' }] },
  ];
  expect(
    diagramContextMenu({ node: items }, 'node', {
      selection: [],
      onOpening: (e) => e.items.pop(),
    })!,
  ).toHaveLength(3);
  expect(
    diagramContextMenu({ node: items }, 'node', {
      selection: [],
      onOpening: (e) => {
        e.cancel = true;
      },
    }),
  ).toBeNull();
  expect(diagramContextMenu({}, 'canvas', { selection: [] })).toEqual([]);
  let s = { path: [0], open: true };
  s = diagramMenuKey(items, s, 'ArrowDown').state;
  expect(s.path).toEqual([3]);
  s = diagramMenuKey(items, s, 'ArrowRight').state;
  expect(s.path).toEqual([3, 0]);
  const r = diagramMenuKey(items, s, 'Enter');
  expect(r.activate).toBe('c1');
  expect(diagramMenuKey(items, s, 'ArrowLeft').state.path).toEqual([3]);
  expect(
    diagramMenuKey(items, { path: [0], open: true }, 'Escape').state.open,
  ).toBe(false);
  expect(diagramMenuOpenKey({ key: 'F10', shiftKey: true })).toBe(true);
  expect(diagramMenuOpenKey({ key: 'F10' })).toBe(false);
});
test('toolbar and inspector', () => {
  const b = { width: 400, height: 300 };
  expect(
    diagramToolbarPosition(
      { x: 100, y: 100, width: 50, height: 50 },
      { width: 100, height: 30 },
      b,
    ),
  ).toMatchObject({ side: 'top', y: 62 });
  expect(
    diagramToolbarPosition(
      { x: 1, y: 1, width: 1, height: 1 },
      { width: 1, height: 1 },
      b,
      { hideWhileDragging: true, dragging: true },
    ),
  ).toBeNull();
  expect(
    diagramToolbarOverflow(
      [
        { id: 'a', width: 40 },
        { id: 'b', width: 40 },
        { id: 'c', width: 40 },
      ],
      100,
    ),
  ).toEqual({ visible: ['a'], overflow: ['b', 'c'] });
  expect(
    diagramToolbarOverflow([{ id: 'a', width: 40 }], 100).overflow,
  ).toEqual([]);
  const schema: InspectorField[] = [
    {
      name: 'w',
      label: 'Width',
      editor: 'number',
      min: 10,
      max: 500,
      section: 'Size',
    },
    {
      name: 'c',
      label: 'Colour',
      editor: 'color',
      visible: (v) => v.styled === true,
    },
  ];
  expect(diagramInspectorFields(schema, {})).toHaveLength(1);
  expect(diagramInspectorFields(schema, { styled: true })).toHaveLength(2);
  expect(diagramInspectorMixed([{ w: 1 }, { w: 1 }], 'w')).toEqual({
    mixed: false,
    value: 1,
  });
  expect(diagramInspectorMixed([{ w: 1 }, { w: 2 }], 'w').mixed).toBe(true);
  expect(diagramInspectorCommit([{ w: 1 }], { w: 5 }, schema)).toMatchObject({
    ok: false,
    errors: ['Width must be at least 10'],
  });
  expect(
    diagramInspectorCommit([{ w: 1 }, { w: 2 }], { w: 50 }, schema),
  ).toMatchObject({ ok: true, label: 'Edit w' });
  expect(diagramInspectorSections(schema).map((s) => s.title)).toEqual([
    'Size',
    'General',
  ]);
});
test('handles', () => {
  const b = { x: 0, y: 0, width: 100, height: 50 };
  expect(diagramAdornerBox(b, 4)).toEqual({
    x: -4,
    y: -4,
    width: 108,
    height: 58,
  });
  expect(diagramResizeHandles(b, 'corners')).toHaveLength(4);
  expect(diagramResizeHandles(b, 'edges')).toHaveLength(4);
  expect(diagramResizeHandles(b)).toHaveLength(8);
  expect(diagramResizeBy(b, 'se', { x: 20, y: 10 })).toEqual({
    x: 0,
    y: 0,
    width: 120,
    height: 60,
  });
  expect(
    diagramResizeBy(b, 'nw', { x: 90, y: 0 }, { width: 20, height: 20 }),
  ).toEqual({ x: 80, y: 0, width: 20, height: 50 });
  expect(
    diagramResizeBy(
      b,
      'e',
      { x: 1000, y: 0 },
      { width: 20, height: 20 },
      { width: 300, height: 100 },
    ).width,
  ).toBe(300);
  expect(diagramRotationFromPointer({ x: 0, y: 0 }, { x: 10, y: 0 })).toEqual({
    angle: 90,
    label: '90°',
  });
  expect(
    diagramRotationFromPointer({ x: 0, y: 0 }, { x: 10, y: -1 }, { snap: 15 })
      .angle,
  ).toBe(90);
  const route = [
    { x: 0, y: 0 },
    { x: 10, y: 0 },
    { x: 10, y: 10 },
  ];
  expect(diagramEdgeHandles(route).map((h) => h.kind)).toEqual([
    'source',
    'bend',
    'target',
  ]);
  expect(diagramEdgeBend.add(route, 0, { x: 5, y: 0 })).toHaveLength(4);
  expect(diagramEdgeBend.remove(route, 0)).toHaveLength(3);
  expect(diagramEdgeBend.remove(route, 1)).toHaveLength(2);
  expect(diagramEdgeBend.move(route, 1, { x: 99, y: 99 })[1]).toEqual({
    x: 99,
    y: 99,
  });
  expect(diagramConnectionHandles(b).map((h) => h.side)).toEqual([
    'top',
    'right',
    'bottom',
    'left',
  ]);
});
test('overlays, touch, locale', () => {
  const m = new DiagramOverlayManager();
  expect(m.show('tooltip', 't1')).toBe(true);
  expect(m.show('menu', 'm1')).toBe(true);
  expect(m.stack).toEqual(['m1']);
  expect(m.show('tooltip', 't2')).toBe(false);
  m.show('toolbar', 'tb');
  expect(m.stack).toEqual(['tb', 'm1']);
  expect(m.escape()).toBe('m1');
  expect(diagramTouchProfile('touch')).toMatchObject({
    longPressMs: 500,
    contextMenuOn: 'long-press',
  });
  expect(diagramTouchProfile('mouse').tooltipOn).toBe('hover');
  const t = diagramContextText('copy', 'ar', { ar: { copy: 'نسخ' } });
  expect(t).toMatchObject({ text: 'نسخ', dir: 'rtl', submenuSide: 'left' });
  expect(t.mirrorSide('left')).toBe('right');
  expect(diagramContextText('copy', 'en', {}, { copy: 'Copy' }).text).toBe(
    'Copy',
  );
});
