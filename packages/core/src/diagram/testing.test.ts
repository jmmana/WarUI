import { expect, test } from 'vitest';
import {
  DIAGRAM_KEY_COMMANDS,
  DiagramEventRecorder,
  DiagramFakeClock,
  DiagramHarnessModel,
  DiagramResourceTracker,
  DiagramScriptRecorder,
  DiagramSettled,
  diagramA11yAudit,
  diagramCheckBudgets,
  diagramEnvReport,
  diagramForcedColorsCheck,
  diagramGenerateGraph,
  diagramImageDiff,
  diagramLayoutInvariants,
  diagramModalityProfile,
  diagramNetworkGuard,
  diagramReflowCheck,
  diagramRunKeyCommands,
  diagramSeededLayout,
  diagramStableSnapshot,
  diagramTestId,
  diagramTestMotion,
  diagramValidateInput,
} from './testing.js';

test('ids, seeds, motion, clock, settle', async () => {
  expect(diagramTestId('node', 'a')).toBe('wd-node-a');
  expect(diagramTestId('edge', 'e', { prefix: 'qa' })).toBe('qa-edge-e');
  expect(diagramTestId('port', 'p', { resolver: (k, i) => `${k}_${i}` })).toBe(
    'port_p',
  );
  expect(diagramSeededLayout(['a', 'b'], 5)).toEqual(
    diagramSeededLayout(['a', 'b'], 5),
  );
  expect(diagramSeededLayout(['a'], 5)).not.toEqual(
    diagramSeededLayout(['a'], 6),
  );
  expect(diagramTestMotion(true)).toEqual({
    durationMs: 0,
    inertia: false,
    animations: false,
  });
  const c = new DiagramFakeClock();
  const log: number[] = [];
  c.setTimeout(() => log.push(c.now()), 500);
  const id = c.setTimeout(() => log.push(-1), 100);
  c.clearTimeout(id);
  c.advance(499);
  expect(log).toEqual([]);
  c.advance(1);
  expect(log).toEqual([500]);
  const s = new DiagramSettled();
  let ev = 0;
  s.onSettled(() => ev++);
  s.begin();
  s.begin();
  let done = false;
  void s.whenSettled().then(() => {
    done = true;
  });
  s.end();
  await Promise.resolve();
  expect(done).toBe(false);
  s.end();
  await s.whenSettled();
  expect([done, ev]).toEqual([true, 1]);
});
test('harness, snapshot, diff, audit, keys, recorders', () => {
  const h = new DiagramHarnessModel(
    [
      {
        id: 'a',
        x: 0,
        y: 0,
        width: 100,
        height: 40,
        label: 'Alpha',
        testId: 'qa-a',
        selected: true,
      },
      { id: 'b', x: 300, y: 0, width: 100, height: 40 },
    ],
    [{ id: 'e', from: 'a', to: 'b' }],
  );
  expect(h.find({ label: 'Alpha' })!.id).toBe('a');
  expect(h.find({ testId: 'nope' })).toBeNull();
  expect(h.state('a')).toMatchObject({ selected: true, degree: 1 });
  expect(h.dragPlan('a', 30, 0)).toHaveLength(5);
  expect(h.dragPlan('zz', 1, 1)).toEqual([]);
  expect(h.connectPlan('a', 'b')[1]).toMatchObject({ x: 300, y: 20 });
  const snap = diagramStableSnapshot({
    nodes: [
      { y: 1.234, id: 'b', x: 2 },
      { id: 'a', x: 1.26, y: 0 },
    ],
    edges: [],
  });
  expect(snap.indexOf('"id": "a"')).toBeLessThan(snap.indexOf('"id": "b"'));
  expect(snap).toContain('1.3');
  expect(
    diagramImageDiff(
      [0, 0, 0, 255, 9, 9, 9, 255],
      [0, 0, 0, 255, 10, 9, 9, 255],
      2,
    ),
  ).toMatchObject({ equal: true });
  expect(diagramImageDiff([0, 0, 0, 255], [200, 0, 0, 255])).toMatchObject({
    equal: false,
    differing: 1,
    ratio: 1,
  });
  expect(diagramImageDiff([0], [0, 0]).equal).toBe(false);
  const a = diagramA11yAudit(
    [
      { id: 'a', name: 'A', contrast: 3 },
      { id: 'a', focusable: true, reachable: false },
    ],
    4.5,
    [(i) => (i.id === 'a' ? 'custom' : null)],
  );
  expect(a.issues.map((i) => i.rule)).toEqual([
    'low-contrast',
    'custom',
    'missing-name',
    'unreachable-focusable',
    'duplicate-id',
    'custom',
  ]);
  expect(
    diagramRunKeyCommands((k) => DIAGRAM_KEY_COMMANDS[k] ?? null).every(
      (r) => r.ok,
    ),
  ).toBe(true);
  expect(diagramRunKeyCommands(() => null).every((r) => !r.ok)).toBe(true);
  const r = new DiagramEventRecorder();
  r.record('dragStart');
  r.record('nodeMoved');
  r.record('announce', 'Moved A', 'polite');
  r.record('dragEnd');
  expect(r.sawSequence(['dragStart', 'nodeMoved', 'dragEnd'])).toBe(true);
  expect(r.sawSequence(['dragEnd', 'dragStart'])).toBe(false);
  expect(r.announcements()).toEqual([
    { text: 'Moved A', politeness: 'polite' },
  ]);
  const sr = new DiagramScriptRecorder();
  sr.add('dragNode', 'a', 10, 0);
  sr.add('connectPorts', 'a.out', 'b.in');
  expect(sr.toScript('bug')).toBe(
    `test('bug', async () => {\n  await harness.dragNode("a", 10, 0);\n  await harness.connectPorts("a.out", "b.in");\n});`,
  );
});
test('invariants, generator, budgets, env, validation, guard', () => {
  const nodes = [
    { id: 'a', x: 0, y: 0, width: 50, height: 50 },
    { id: 'b', x: 40, y: 0, width: 50, height: 50 },
    { id: 'c', x: 500, y: 0, width: 50, height: 50 },
  ];
  const edges = [
    { from: { x: 0, y: 0 }, to: { x: 10, y: 10 } },
    { from: { x: 0, y: 10 }, to: { x: 10, y: 0 } },
  ];
  expect(
    diagramLayoutInvariants(nodes, edges, { width: 520, height: 100 }),
  ).toEqual({
    overlaps: [['a', 'b']],
    crossings: 1,
    outside: ['c'],
    ok: false,
  });
  expect(diagramLayoutInvariants([nodes[0]!]).ok).toBe(true);
  for (const shape of [
    'tree',
    'dag',
    'cyclic',
    'dense',
    'disconnected',
    'nested',
  ] as const)
    expect(diagramGenerateGraph(shape, 30, 4)).toEqual(
      diagramGenerateGraph(shape, 30, 4),
    );
  expect(diagramGenerateGraph('tree', 7).edges).toHaveLength(6);
  expect(diagramGenerateGraph('cyclic', 5).edges).toHaveLength(5);
  expect(diagramGenerateGraph('disconnected', 10).edges.length).toBeLessThan(9);
  expect(diagramGenerateGraph('nested', 5).nodes[4]!.parentId).toBe('n1');
  expect(
    diagramCheckBudgets(
      { render: 90, layout: 300 },
      { render: 100, layout: 200, pan: 16 },
    ).failures.map((f) => f.metric),
  ).toEqual(['layout', 'pan']);
  expect(
    diagramEnvReport({
      userAgent: 'Mozilla Firefox/120',
      features: {
        ResizeObserver: true,
        'Intl.Segmenter': true,
        'CSS.supports': true,
      },
    }),
  ).toMatchObject({ supported: true, engine: 'gecko' });
  expect(diagramEnvReport({}).missing).toHaveLength(3);
  expect(diagramModalityProfile('touch').hit).toBe(24);
  expect(
    diagramForcedColorsCheck({
      edge: { stroke: 'system.text' },
      focus: { stroke: 'accent' },
    }),
  ).toEqual({ ok: false, notMapped: ['focus'] });
  expect(
    diagramReflowCheck({ width: 800, zoom: 4, dir: 'rtl' }, [
      { id: 'inspector', minWidth: 300 },
      { id: 'minimap', minWidth: 100 },
    ]),
  ).toEqual({
    effectiveWidth: 200,
    layout: 'stacked',
    hidden: ['inspector'],
    mirrored: true,
  });
  const t = new DiagramResourceTracker();
  t.acquire('listener', 'resize');
  t.acquire('timer', '1');
  t.release('timer', '1');
  expect(t.leaks).toEqual(['listener:resize']);
  expect(
    diagramValidateInput(
      [
        { id: 'a', x: 0, y: 0, type: 'task' },
        { id: 'a', x: 'bad', y: 0, type: 'zzz' },
        { x: 1, y: 1 },
      ],
      [{ from: 'a', to: 'q' }],
      ['task'],
    ).errors.map((e) => e.code),
  ).toEqual([
    'duplicate-id',
    'invalid-coordinates',
    'unknown-type',
    'invalid-id',
    'dangling-edge',
  ]);
  expect(diagramValidateInput([{ id: 'a', x: 0, y: 0 }], []).state).toBe(
    'ready',
  );
  const g = diagramNetworkGuard(['https://ok.test']);
  expect(g.clean).toBe(true);
  expect(() => g.fetch('https://evil.test/x')).toThrow();
  expect(g.attempts).toEqual(['https://evil.test/x']);
});
