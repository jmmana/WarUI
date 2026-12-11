import { afterEach, expect, test } from 'vitest';
import {
  DiagramClipboardChannel,
  diagramAltDragDuplicate,
  diagramApplyStyle,
  diagramBatches,
  diagramClipboardAnnounce,
  diagramClipboardParse,
  diagramClipboardStrategy,
  diagramClipboardText,
  diagramClipboardWrite,
  diagramCopy,
  diagramCopyStyle,
  diagramCut,
  diagramDuplicate,
  diagramPaste,
  diagramPasteCommand,
  diagramSanitizeEnvelope,
  diagramTextToNodes,
  type ClipNode,
} from './clipboard.js';

const n = (
  id: string,
  x: number,
  y: number,
  extra: Partial<ClipNode> = {},
): ClipNode => ({ id, x, y, width: 100, height: 40, text: id, ...extra });
const nodes = [
  n('a', 0, 0),
  n('b', 200, 0),
  n('c', 400, 0),
  n('g', 0, 100, { width: 300, height: 200 }),
  n('k', 10, 110, { parentId: 'g' }),
];
const edges = [
  { id: 'ab', from: 'a', to: 'b' },
  { id: 'bc', from: 'b', to: 'c' },
];
afterEach(() => DiagramClipboardChannel.reset());

test('copy: edges, containers, hooks, flags', () => {
  const env = diagramCopy(nodes, edges, ['a', 'b'])!;
  expect(env.edges.map((e) => e.id)).toEqual(['ab']);
  expect(
    diagramCopy(nodes, edges, ['b'], { danglingEdges: 'keep' })!.edges,
  ).toHaveLength(2);
  expect(diagramCopy(nodes, edges, ['g'])!.nodes.map((x) => x.id)).toEqual([
    'g',
    'k',
  ]);
  expect(diagramCopy(nodes, edges, ['k'])!.nodes[0]!.parentId).toBeNull();
  expect(
    diagramCopy(nodes, edges, ['k'], { childAlone: 'keep-parent' })!.nodes[0]!
      .parentId,
  ).toBe('g');
  expect(
    diagramCopy(nodes, edges, ['a'], { onBeforeCopy: () => false }),
  ).toBeNull();
  expect(
    diagramCopy([n('x', 0, 0, { copyable: false })], [], ['x']),
  ).toBeNull();
});
test('paste: offset, cascade, pointer, grid, ids, select, containers, avoid', () => {
  const env = diagramCopy(nodes, edges, ['a', 'b'])!;
  const ids = nodes.map((x) => x.id);
  const p = diagramPaste(env, ids)!;
  expect(p.nodes.map((x) => [x.x, x.y])).toEqual([
    [20, 20],
    [220, 20],
  ]);
  expect(p.edges[0]).toMatchObject({ from: p.idMap.a, to: p.idMap.b });
  expect(p.selection).toEqual(p.nodes.map((x) => x.id));
  expect(diagramPaste(env, ids, { cascade: 2 })!.nodes[0]!.x).toBe(60);
  expect(
    diagramPaste(env, ids, { pointer: { x: 500, y: 500 } })!.nodes[1]!.x,
  ).toBe(700);
  expect(diagramPaste(env, ids, { offset: 13, grid: 10 })!.nodes[0]!.x).toBe(
    10,
  );
  expect(diagramPaste(env, ['a-copy1'])!.idMap.a).toBe('a-copy1-1');
  expect(
    diagramPaste(env, ids, { select: 'keep', previousSelection: ['z'] })!
      .selection,
  ).toEqual(['z']);
  expect(diagramPaste(env, ids, { select: 'none' })!.selection).toEqual([]);
  expect(
    diagramPaste(env, ids, {
      containers: [{ id: 'lane', x: 0, y: 0, width: 1000, height: 1000 }],
    })!.nodes[0]!.parentId,
  ).toBe('lane');
  expect(
    diagramPaste(env, ids, {
      avoid: [{ x: 0, y: 0, width: 150, height: 150 }],
    })!.nodes[0]!.x,
  ).toBeGreaterThanOrEqual(150);
  expect(diagramPaste(env, ids, { readOnly: true })).toBeNull();
  expect(diagramPaste(env, ids, { onBeforePaste: () => false })).toBeNull();
  const group = diagramPaste(diagramCopy(nodes, edges, ['g'])!, ids)!;
  expect(group.nodes[1]!.parentId).toBe(group.idMap.g);
});
test('cut, duplicate, command', () => {
  const c = diagramCut(nodes, edges, ['b'])!;
  expect(c.removeEdges.sort()).toEqual(['ab', 'bc']);
  expect(diagramCut(nodes, edges, ['b'], { readOnly: true })).toBeNull();
  expect(
    diagramCut([n('x', 0, 0, { deletable: false })], [], ['x'])!.removeNodes,
  ).toEqual([]);
  const d = diagramDuplicate(
    nodes,
    edges,
    ['a'],
    nodes.map((x) => x.id),
  )!;
  const model = { nodes: [...nodes], edges: [...edges], selection: ['a'] };
  const cmd = diagramPasteCommand(model, d);
  cmd.execute();
  expect(model.nodes).toHaveLength(6);
  cmd.undo();
  expect(model.nodes).toHaveLength(5);
  expect(model.selection).toEqual(['a']);
});
test('system clipboard: write, parse, sanitize, text, channel, strategy', async () => {
  const env = diagramCopy(nodes, edges, ['a', 'b'])!;
  let written = '';
  expect(
    await diagramClipboardWrite(env, {
      writeText: (s) => {
        written = s;
        return Promise.resolve();
      },
    }),
  ).toBe('written');
  expect(
    await diagramClipboardWrite(env, {
      writeText: () => Promise.reject(new Error('denied')),
    }),
  ).toBe('fallback');
  expect(await diagramClipboardWrite(env, undefined)).toBe('fallback');
  expect(diagramClipboardText(env)).toBe('a\nb');
  expect(diagramClipboardParse(written).ok).toBe(true);
  expect(diagramClipboardParse('nope')).toEqual({
    ok: false,
    reason: 'not-json',
  });
  expect(diagramClipboardParse('{"format":"x"}')).toEqual({
    ok: false,
    reason: 'wrong-format',
  });
  expect(
    diagramClipboardParse(
      '{"format":"warui-diagram","version":9,"nodes":[],"edges":[]}',
    ),
  ).toEqual({ ok: false, reason: 'unsupported-version' });
  expect(
    diagramClipboardParse(
      '{"format":"warui-diagram","version":1,"nodes":[{"id":1}],"edges":[]}',
    ),
  ).toEqual({ ok: false, reason: 'bad-node' });
  const dirty = JSON.parse(
    '{"format":"warui-diagram","version":1,"nodes":[{"id":"a","x":0,"y":0,"width":1,"height":1,"text":"<script>x</script>hi","__proto__":{"p":1}},{"id":"b","x":"NaN","y":0}],"edges":[{"id":"e","from":"a","to":"b"}]}',
  ) as never;
  const s = diagramSanitizeEnvelope(dirty);
  expect(s.nodes[0]!.text).toBe('xhi');
  expect(s.nodes).toHaveLength(1);
  expect(s.edges).toEqual([]);
  expect(diagramTextToNodes('one\ntwo\n\nthree').map((x) => x.text)).toEqual([
    'one',
    'two',
    'three',
  ]);
  expect(diagramTextToNodes('one\ntwo\n\nthree', 'paragraph')).toHaveLength(2);
  expect(diagramTextToNodes('one\ntwo', 'whole')).toHaveLength(1);
  new DiagramClipboardChannel('c').put({
    ...env,
    nodes: [n('t', 0, 0, { type: 'task' })],
  });
  expect(
    new DiagramClipboardChannel('c', { task: 'step' }).take()!.nodes[0]!.type,
  ).toBe('step');
  expect(new DiagramClipboardChannel('none').take()).toBeNull();
  expect(
    diagramClipboardStrategy({ asyncApi: true, permission: 'denied' }),
  ).toBe('dom-events');
  expect(diagramClipboardStrategy({ asyncApi: true })).toBe('async');
});
test('alt drag, style painter, batches, announce', () => {
  const r = diagramAltDragDuplicate(
    nodes,
    edges,
    ['a'],
    { dx: 50, dy: 60 },
    nodes.map((x) => x.id),
  )!;
  expect([r.nodes[0]!.x, r.nodes[0]!.y]).toEqual([50, 60]);
  const styled = diagramApplyStyle(
    [n('t', 5, 5)],
    diagramCopyStyle(n('s', 0, 0, { style: { fill: 'x' } })),
  );
  expect(styled[0]).toMatchObject({ x: 5, style: { fill: 'x' } });
  const prog: number[] = [];
  expect(
    diagramBatches(
      Array.from({ length: 10 }, (_, i) => i),
      4,
      () => {},
      (d) => prog.push(d),
    ),
  ).toBe(3);
  expect(prog).toEqual([4, 8, 10]);
  expect(diagramClipboardAnnounce('paste', 1)).toBe('Pasted 1 element');
  expect(
    diagramClipboardAnnounce('copy', 3, { copy: (c) => `${c} copiados` }),
  ).toBe('3 copiados');
});
