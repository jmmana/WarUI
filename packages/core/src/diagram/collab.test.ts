import { expect, test } from 'vitest';
import {
  DiagramAwareness,
  DiagramCollab,
  DiagramLocks,
  DiagramLwwMap,
  DiagramMemoryHub,
  DiagramMemoryTransport,
  DiagramOfflineQueue,
  DiagramOpBatcher,
  DiagramRemoteAnnouncer,
  DiagramRemoteApplier,
  diagramComposeOps,
  diagramInverseOp,
  diagramMigrateOp,
  diagramReplayAt,
  diagramResolveConflict,
  diagramResyncPlan,
  diagramRoleCan,
  diagramSecureChannel,
  diagramSimulate,
  diagramThreads,
  diagramTransformOp,
  diagramValidateIncoming,
  type DiagramOp,
} from './collab.js';

const op = (
  id: string,
  user: string,
  type: DiagramOp['type'],
  target: string,
  patch?: Record<string, unknown>,
  ts = 1,
  schemaVersion = 1,
): DiagramOp => ({ id, user, type, target, patch, schemaVersion, ts });
test('stream, remote apply, migration', () => {
  const c = new DiagramCollab('ana', { now: () => 5 });
  const seen: DiagramOp[] = [];
  c.subscribe((o) => seen.push(o));
  c.local('add', 'n1', { x: 1 });
  expect(seen[0]).toMatchObject({
    id: 'ana-1',
    schemaVersion: 1,
    ts: 5,
    seq: 1,
  });
  expect(
    new DiagramCollab('x', { enabled: false }).local('add', 'n'),
  ).toBeNull();
  const model = new Map<string, Record<string, unknown>>();
  const rejected: string[] = [];
  const a = new DiagramRemoteApplier(model, {
    schemaVersion: 2,
    migrators: { 1: (o) => ({ ...o, patch: { ...o.patch, v2: true } }) },
    onReject: (o) => rejected.push(o.id),
  });
  expect(
    a.apply([
      op('1', 'bo', 'add', 'n', { x: 1 }),
      op('1', 'bo', 'add', 'n', { x: 9 }),
      op('2', 'bo', 'update', 'n', { y: 2 }, 2, 2),
      op('3', 'bo', 'add', 'z', {}, 1, 9),
    ]),
  ).toBe(2);
  expect(model.get('n')).toEqual({ x: 1, v2: true, y: 2 });
  expect(rejected).toEqual(['3']);
  a.apply([op('4', 'bo', 'remove', 'n', undefined, 3, 2)]);
  expect(model.has('n')).toBe(false);
  expect(diagramMigrateOp(op('m', 'u', 'add', 'n'), {}, 2)).toBeNull();
});
test('transport, presence, offline, resync', () => {
  const hub = new DiagramMemoryHub();
  const t1 = new DiagramMemoryTransport(hub),
    t2 = new DiagramMemoryTransport(hub);
  const got: unknown[] = [];
  t2.onMessage((m) => got.push(m));
  t1.connect();
  t2.connect();
  t1.send({ hi: 1 });
  t2.close();
  t1.send({ hi: 2 });
  expect(got).toEqual([{ hi: 1 }]);
  const aw = new DiagramAwareness();
  aw.update({
    user: 'bo',
    name: 'Bo',
    color: 'accent-1',
    initials: 'B',
    cursor: { x: 10, y: 10 },
    selection: ['n1'],
    viewport: { x: 0, y: 0, width: 5, height: 5 },
  });
  aw.update({
    user: 'me',
    name: 'Me',
    color: 'accent-2',
    initials: 'M',
    selection: ['n2'],
  });
  expect(aw.cursors({ x: 100, y: 0, zoom: 2 })).toEqual([
    { user: 'bo', label: 'Bo', x: 120, y: 20 },
  ]);
  expect(aw.outlines('me')).toEqual([
    { id: 'n1', user: 'bo', name: 'Bo', color: 'accent-1' },
  ]);
  expect(aw.follow('bo')).toEqual({ x: 0, y: 0, width: 5, height: 5 });
  aw.leave('bo');
  expect(aw.all).toHaveLength(1);
  const sent: string[] = [];
  const q = new DiagramOfflineQueue((o) => sent.push(o.id));
  q.setOnline(false);
  q.push(op('a', 'u', 'add', 'n'));
  q.push(op('b', 'u', 'add', 'm'));
  expect(q.pending).toBe(2);
  q.setOnline(true);
  expect(sent).toEqual(['a', 'b']);
  expect([
    diagramResyncPlan(5, 5, 100),
    diagramResyncPlan(5, 20, 100),
    diagramResyncPlan(5, 500, 100),
  ]).toEqual([
    { mode: 'none' },
    { mode: 'delta', from: 5 },
    { mode: 'snapshot' },
  ]);
});
test('undo, crdt, ot, conflicts', () => {
  const mine = op('1', 'me', 'update', 'n', { x: 5, y: 6 });
  const later = [op('2', 'bo', 'update', 'n', { y: 99 })];
  expect(diagramInverseOp(mine, { x: 1, y: 2 }, later)?.patch).toEqual({
    x: 1,
  });
  expect(
    diagramInverseOp(mine, { x: 1, y: 2 }, [
      op('3', 'bo', 'update', 'n', { x: 0, y: 0 }),
    ]),
  ).toBeNull();
  expect(diagramInverseOp(op('a', 'me', 'add', 'n'), undefined, [])?.type).toBe(
    'remove',
  );
  expect(
    diagramInverseOp(op('r', 'me', 'remove', 'n'), { x: 1 }, []),
  ).toMatchObject({ type: 'add', patch: { x: 1 } });
  const a = new DiagramLwwMap(),
    b = new DiagramLwwMap();
  a.set('n', 'x', 1, 1, 'a');
  b.set('n', 'x', 2, 2, 'b');
  b.set('n', 'y', 7, 1, 'b');
  a.merge(b);
  b.merge(a);
  expect(a.get('n')).toEqual({ x: 2, y: 7 });
  expect(b.get('n')).toEqual(a.get('n'));
  a.set('n', 'x', 'tie-a', 5, 'a');
  a.set('n', 'x', 'tie-z', 5, 'z');
  expect(a.get('n').x).toBe('tie-z');
  expect(
    diagramTransformOp(
      op('1', 'a', 'update', 'n', { x: 1 }, 1),
      op('2', 'b', 'update', 'n', { x: 2 }, 2),
    ),
  ).toBeNull();
  expect(
    diagramTransformOp(
      op('1', 'a', 'update', 'n', { x: 1, y: 1 }, 1),
      op('2', 'b', 'update', 'n', { x: 2 }, 2),
    )?.patch,
  ).toEqual({ y: 1 });
  expect(
    diagramTransformOp(
      op('1', 'a', 'update', 'n', { x: 1 }),
      op('2', 'b', 'remove', 'n'),
    ),
  ).toBeNull();
  expect(
    diagramComposeOps(
      op('1', 'a', 'update', 'n', { x: 1 }),
      op('2', 'a', 'update', 'n', { y: 2 }),
    )?.patch,
  ).toEqual({ x: 1, y: 2 });
  const x = op('1', 'a', 'update', 'n', { c: 'A' }, 1),
    y = op('2', 'b', 'update', 'n', { c: 'B' }, 2);
  expect(diagramResolveConflict(x, y, 'last-writer-wins').result).toEqual({
    c: 'B',
  });
  expect(diagramResolveConflict(x, y, 'first-writer-wins').result).toEqual({
    c: 'A',
  });
  expect(diagramResolveConflict(x, y, 'manual')).toMatchObject({
    pending: true,
    options: { c: ['A', 'B'] },
  });
  expect(
    diagramResolveConflict(x, op('3', 'b', 'update', 'n', { d: 1 }), 'manual')
      .pending,
  ).toBe(false);
});
test('locks, threads, roles, validation, replay, batching, announce, simulate, crypto', () => {
  let t = 0;
  const l = new DiagramLocks(100, () => t);
  expect([l.acquire('n', 'a'), l.acquire('n', 'b'), l.holder('n')]).toEqual([
    true,
    false,
    'a',
  ]);
  t = 200;
  expect(l.acquire('n', 'b')).toBe(true);
  l.release('n', 'a');
  expect(l.holder('n')).toBe('b');
  let th = diagramThreads.add([], { element: 'n1' }, 'ana', 'check this');
  th = diagramThreads.reply(th, 't1', 'bo', 'ok');
  th = diagramThreads.edit(th, 't1', 'c2', 'ana', 'nope');
  th = diagramThreads.edit(th, 't1', 'c2', 'bo', 'done');
  expect(th[0]!.comments[1]).toMatchObject({ text: 'done', edited: true });
  th = diagramThreads.resolve(th, 't1', true);
  expect(diagramThreads.visible(th, false)).toHaveLength(0);
  th = diagramThreads.orphan(th, 'n1', { x: 5, y: 5 });
  expect(th[0]).toMatchObject({
    orphaned: true,
    anchor: { point: { x: 5, y: 5 } },
  });
  expect([
    diagramRoleCan('viewer', 'edit'),
    diagramRoleCan('commenter', 'comment'),
    diagramRoleCan('owner', 'manage'),
  ]).toEqual([false, true, true]);
  expect(
    diagramValidateIncoming(op('1', 'a', 'add', 'n'), {
      role: 'viewer',
      schemaVersion: 1,
    }),
  ).toEqual({ ok: false, reason: 'forbidden' });
  expect(
    diagramValidateIncoming(op('1', 'a', 'add', 'n', undefined, 1, 3), {
      role: 'editor',
      schemaVersion: 1,
    }),
  ).toEqual({ ok: false, reason: 'schema' });
  expect(
    diagramValidateIncoming(op('1', 'a', 'add', 'n', { big: 'x'.repeat(50) }), {
      role: 'editor',
      schemaVersion: 1,
      maxPatchBytes: 10,
    }),
  ).toEqual({ ok: false, reason: 'too-large' });
  expect(
    diagramValidateIncoming(op('1', 'a', 'add', 'n'), {
      role: 'editor',
      schemaVersion: 1,
      hook: () => false,
    }),
  ).toEqual({ ok: false, reason: 'rejected-by-host' });
  expect(
    diagramValidateIncoming(op('1', 'a', 'add', 'n'), {
      role: 'editor',
      schemaVersion: 1,
    }).ok,
  ).toBe(true);
  const ops = [
    op('1', 'ana', 'add', 'n', { x: 1 }),
    op('2', 'bo', 'update', 'n', { x: 2 }),
  ];
  expect(diagramReplayAt(ops, 1)).toMatchObject({ lastBy: 'ana' });
  expect(diagramReplayAt(ops, 2).model.get('n')).toEqual({ x: 2 });
  let now = 0;
  const flushed: number[] = [];
  const b = new DiagramOpBatcher(
    (o) => flushed.push(o.length),
    100,
    () => now,
  );
  b.add(ops[0]!);
  now = 10;
  b.add(ops[1]!);
  b.add(ops[1]!);
  expect(flushed).toEqual([1]);
  now = 200;
  b.flush();
  expect(b.metrics).toEqual({ sent: 3, batches: 2, buffered: 0 });
  b.flush();
  let n2 = 0;
  const an = new DiagramRemoteAnnouncer(1000, () => n2);
  expect(an.note('Ben', 'added node', 'Payment')).toBe(
    'Ben added node Payment',
  );
  expect(an.note('Ann', 'moved', 'A')).toBeNull();
  n2 = 2000;
  expect(an.note('Ann', 'moved', 'B')).toBe('2 changes by collaborators');
  expect(
    new DiagramRemoteAnnouncer(0, () => 0, 'off').note('a', 'b', 'c'),
  ).toBeNull();
  expect(
    diagramSimulate(4, 20, { seed: 7, duplicate: 0.5, reorder: true })
      .converged,
  ).toBe(true);
  const ch = diagramSecureChannel(
    (s) => s.split('').reverse().join(''),
    (s) => s.split('').reverse().join(''),
  );
  expect(ch.open<{ a: number }>(ch.seal({ a: 1 }))).toEqual({ a: 1 });
  expect(ch.seal({ a: 1 })).not.toBe(JSON.stringify({ a: 1 }));
});
