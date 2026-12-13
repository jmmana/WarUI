import { expect, test } from 'vitest';
import {
  DiagramValidator,
  diagramFindCycles,
  diagramGroupIssues,
  diagramIssueMarker,
  diagramLoadValidated,
  diagramRuleDegree,
  diagramRuleGraph,
  diagramRuleLoops,
  diagramRuleNoCycles,
  diagramRulePortCapacity,
  diagramRulePortTypes,
  diagramRulePredicate,
  diagramRuleSchema,
  diagramRuleTypeCount,
  diagramRuleTypeMatrix,
  diagramValidateField,
  diagramWouldCreateCycle,
  type VModel,
} from './validation.js';

const n = (id: string, type = 't', data?: Record<string, unknown>) => ({
  id,
  type,
  data,
});
const e = (id: string, from: string, to: string, extra = {}) => ({
  id,
  from,
  to,
  ...extra,
});
const model = (
  nodes: ReturnType<typeof n>[],
  edges: ReturnType<typeof e>[],
  ports?: VModel['ports'],
): VModel => ({ nodes, edges, ports });

test('connection rules', async () => {
  const v = new DiagramValidator([
    diagramRuleTypeMatrix({ start: ['task'], task: ['end'] }),
  ]);
  const r = await v.validate(
    model([n('a', 'start'), n('b', 'end')], [e('x', 'a', 'b')]),
  );
  expect(r.valid).toBe(false);
  expect(r.issues[0]).toMatchObject({
    rule: 'type-matrix',
    target: 'x',
    message: 'start cannot connect to end',
  });
  const ports = {
    'a.o': { dataType: 'number', role: 'out' as const },
    'b.i': { dataType: 'string', role: 'in' as const },
    'c.i': { dataType: 'number', role: 'in' as const },
  };
  const pv = new DiagramValidator([diagramRulePortTypes()]);
  expect(
    (
      await pv.validate(
        model([], [e('1', 'a', 'b', { fromPort: 'o', toPort: 'i' })], ports),
      )
    ).issues[0]!.message,
  ).toBe('number output cannot feed string input');
  expect(
    (
      await pv.validate(
        model([], [e('1', 'a', 'c', { fromPort: 'o', toPort: 'i' })], ports),
      )
    ).valid,
  ).toBe(true);
  expect(
    (
      await pv.validate(
        model([], [e('1', 'c', 'a', { fromPort: 'i', toPort: 'o' })], ports),
      )
    ).valid,
  ).toBe(false);
  const pr = new DiagramValidator([
    diagramRulePredicate('no-x', (ed) =>
      ed.id === 'bad' ? 'not allowed' : true,
    ),
  ]);
  expect(
    (await pr.validate(model([], [e('bad', 'a', 'b'), e('ok', 'a', 'b')])))
      .issues,
  ).toHaveLength(1);
  const lp = new DiagramValidator([diagramRuleLoops({})]);
  expect(
    (
      await lp.validate(
        model([], [e('s', 'a', 'a'), e('1', 'a', 'b'), e('2', 'a', 'b')]),
      )
    ).issues.map((i) => i.message),
  ).toEqual(['A node cannot connect to itself', 'Duplicate connection']);
  expect(
    (
      await new DiagramValidator([
        diagramRuleLoops({ selfLoops: true, duplicates: true }),
      ]).validate(model([], [e('s', 'a', 'a')]))
    ).valid,
  ).toBe(true);
});
test('counts and capacity', async () => {
  const d = new DiagramValidator([
    diagramRuleDegree({ start: { out: [1, 1] }, task: { in: [1] } }),
    diagramRuleTypeCount({ start: [1, 1], end: [1] }),
  ]);
  const r = await d.validate(
    model([n('s1', 'start'), n('s2', 'start'), n('t', 'task')], []),
  );
  expect(r.issues.map((i) => i.message).sort()).toEqual([
    'At most 1 start allowed',
    'Need at least 1 end',
    'start needs at least 1 outgoing',
    'start needs at least 1 outgoing',
    'task needs at least 1 incoming',
  ]);
  const c = new DiagramValidator([diagramRulePortCapacity()]);
  const ports = { 'a.o': { maxConnections: 1 }, 'b.i': { required: true } };
  expect(
    (
      await c.validate(
        model(
          [],
          [
            e('1', 'a', 'x', { fromPort: 'o' }),
            e('2', 'a', 'y', { fromPort: 'o' }),
          ],
          ports,
        ),
      )
    ).issues.map((i) => i.target),
  ).toEqual(['a.o', 'b.i']);
});
test('cycles', async () => {
  const nodes = [n('a'), n('b'), n('c')];
  const edges = [e('1', 'a', 'b'), e('2', 'b', 'c')];
  expect(diagramFindCycles({ nodes, edges })).toEqual([]);
  expect(diagramWouldCreateCycle({ nodes, edges }, 'c', 'a')).toBe(true);
  expect(diagramWouldCreateCycle({ nodes, edges }, 'a', 'c')).toBe(false);
  const r = await new DiagramValidator([diagramRuleNoCycles()]).validate(
    model(nodes, [...edges, e('3', 'c', 'a')]),
  );
  expect(r.issues[0]!.message).toBe('Cycle: a -> b -> c');
});
test('fields and graph rules', async () => {
  expect(
    diagramValidateField('age', 200, { type: 'number', max: 120 }),
  ).toEqual(['age must be at most 120']);
  expect(
    diagramValidateField('code', 'x', {
      pattern: '^[A-Z]+$',
      minLength: 2,
      custom: () => 'custom',
    }),
  ).toEqual(['code is too short', 'code has the wrong format', 'custom']);
  expect(diagramValidateField('n', undefined, { required: true })).toEqual([
    'n is required',
  ]);
  expect(diagramValidateField('n', 'x', { type: 'number' })).toEqual([
    'n must be a number',
  ]);
  const s = new DiagramValidator([
    diagramRuleSchema({ person: { name: { required: true } } }),
  ]);
  expect(
    (await s.validate(model([n('p', 'person', {})], []))).issues[0]!.message,
  ).toBe('name is required');
  const g = new DiagramValidator([
    diagramRuleGraph({ reachableFrom: 'a', noOrphans: true, singleRoot: true }),
  ]);
  const r = await g.validate(
    model(
      [n('a'), n('b'), n('o'), n('r2'), n('z')],
      [e('1', 'a', 'b'), e('2', 'r2', 'z')],
    ),
  );
  expect(r.issues.map((i) => i.message)).toEqual([
    'Orphan node',
    'More than one root',
    'Not reachable from a',
    'Not reachable from a',
    'Not reachable from a',
  ]);
  expect(r.valid).toBe(true);
});
test('modes, markers, suppression, templates, async, timing, incremental, loading', async () => {
  const bad = diagramRulePredicate('bad', () => 'nope');
  const soft = {
    ...diagramRulePredicate('soft', () => 'meh'),
    mode: 'warning' as const,
  };
  const v = new DiagramValidator([{ ...bad, mode: 'blocking' }, soft]);
  const before = model([], []);
  const after = model([], [e('1', 'a', 'b')]);
  const events: string[] = [];
  v.on((x) => events.push(x.type));
  const res = await v.checkChange(before, after);
  expect(res.allowed).toBe(false);
  expect(events).toContain('blocked');
  v.mode = 'blocking';
  expect(v.blocks(soft)).toBe(false);
  v.setEnabled('bad', false);
  expect((await v.checkChange(before, after)).allowed).toBe(true);
  v.suppress('soft', '1', 'accepted by ops');
  expect((await v.validate(after)).suppressed).toBe(1);
  expect(v.suppressionReasons['soft:1']).toBe('accepted by ops');
  const t = new DiagramValidator([diagramRulePredicate('p', () => 'raw')]);
  t.templates.p = 'Rule failed: {message}';
  expect((await t.validate(after)).issues[0]!.message).toBe('Rule failed: raw');
  const asyncRule = {
    id: 'srv',
    check: async () => {
      await Promise.resolve();
      return [{ target: 'x', message: 'unknown id' }];
    },
  };
  expect(
    (await new DiagramValidator([asyncRule]).validate(after)).issues,
  ).toHaveLength(1);
  t.timing = 'save';
  expect([
    t.shouldRun('change'),
    t.shouldRun('save'),
    t.shouldRun('manual'),
  ]).toEqual([false, true, true]);
  const inc = new DiagramValidator([
    diagramRuleSchema({ t: { n: { required: true } } }),
    diagramRuleNoCycles(),
  ]);
  const out = await inc.revalidate(model([n('a'), n('b')], []), ['a']);
  expect(out.ran).toEqual(['schema', 'no-cycles']);
  expect((await inc.revalidate(model([n('a')], []), ['zzz'])).ran).toEqual([
    'no-cycles',
  ]);
  const rep = await new DiagramValidator([
    diagramRulePredicate('x', () => 'm'),
  ]).validate(after);
  expect(diagramIssueMarker(rep.issues, '1')).toMatchObject({
    severity: 'error',
    badge: 1,
  });
  expect(diagramIssueMarker(rep.issues, 'zz')).toBeNull();
  expect(diagramGroupIssues(rep.issues, 'rule')[0]!.key).toBe('x');
  const strict = await diagramLoadValidated(
    after,
    new DiagramValidator([diagramRulePredicate('x', () => 'm')]),
    'strict',
  );
  expect(strict.loaded).toBe(false);
  expect(
    (
      await diagramLoadValidated(
        after,
        new DiagramValidator([diagramRulePredicate('x', () => 'm')]),
        'lenient',
      )
    ).loaded,
  ).toBe(true);
});
