import { describe, expect, it, vi } from 'vitest';
import { createDockModel } from './layout.js';
import {
  MAX_DEPTH,
  resolveLayoutPath,
  validateLayout,
  validationIssueCodes,
  type CustomValidator,
  type ValidationIssue,
} from './validation.js';
import { SCHEMA_VERSION } from './versioning.js';

const tool = (id: string) => ({ id, kind: 'tool' });
const group = (id: string, panes: unknown[], active?: string) => ({
  type: 'tabs',
  id,
  panes,
  ...(active === undefined ? {} : { activePaneId: active }),
});
const two = (a: unknown, b: unknown) => ({
  type: 'split',
  orientation: 'horizontal',
  sizes: [0.5, 0.5],
  children: [a, b],
});
const valid = () => ({
  schemaVersion: SCHEMA_VERSION,
  root: {
    type: 'split',
    id: 'root',
    orientation: 'horizontal',
    sizes: [0.2, 0.8],
    children: [
      group('left', [tool('explorer')], 'explorer'),
      {
        type: 'documentArea',
        id: 'center',
        panes: [{ id: 'a', kind: 'document' }],
        activePaneId: 'a',
      },
    ],
  },
});

const all = (snapshot: unknown, options?: Parameters<typeof validateLayout>[1]) => {
  const report = validateLayout(snapshot, options);
  return [...report.errors, ...report.warnings];
};
const find = (issues: ValidationIssue[], code: string) =>
  issues.find((issue) => issue.code === code);

const loop: { type: string; children: unknown[] } = { type: 'split', children: [] };
loop.children.push(loop);
let deep: unknown = group('leaf', []);
for (let i = 0; i < MAX_DEPTH + 50; i++) deep = { type: 'split', children: [deep] };

const cases: Record<string, { snapshot: unknown; path?: string }> = {
  'invalid-type': { snapshot: 42, path: '' },
  'invalid-schema-version': {
    snapshot: { schemaVersion: '1', root: group('g', []) },
    path: 'schemaVersion',
  },
  'future-schema-version': {
    snapshot: { schemaVersion: SCHEMA_VERSION + 1, root: group('g', []) },
    path: 'schemaVersion',
  },
  'missing-root': { snapshot: {}, path: 'root' },
  'invalid-node': { snapshot: { root: { id: 'x' } }, path: 'root.type' },
  'unknown-node-type': { snapshot: { root: { type: 'floating' } }, path: 'root.type' },
  'invalid-id': { snapshot: { root: { type: 'tabs', id: 5 } }, path: 'root.id' },
  'duplicate-id': {
    snapshot: { root: two(group('g', []), group('g', [])) },
    path: 'root.children[1].id',
  },
  'invalid-children': {
    snapshot: { root: { type: 'split', children: 'x' } },
    path: 'root.children',
  },
  'invalid-orientation': {
    snapshot: { root: { type: 'split', orientation: 'diagonal', children: [] } },
    path: 'root.orientation',
  },
  'sizes-mismatch': {
    snapshot: {
      root: { type: 'split', sizes: [1], children: [group('a', []), group('b', [])] },
    },
    path: 'root.sizes',
  },
  'sizes-not-positive': {
    snapshot: {
      root: { type: 'split', sizes: [0, 1], children: [group('a', []), group('b', [])] },
    },
    path: 'root.sizes',
  },
  'single-child-split': {
    snapshot: { root: { type: 'split', children: [group('g', [])] } },
    path: 'root.children',
  },
  'invalid-panes': { snapshot: { root: { type: 'tabs', panes: {} } }, path: 'root.panes' },
  'missing-pane-id': {
    snapshot: { root: group('g', [{ kind: 'tool' }]) },
    path: 'root.panes[0].id',
  },
  'invalid-pane-kind': {
    snapshot: { root: group('g', [{ id: 'p', kind: 'weird' }]) },
    path: 'root.panes[0].kind',
  },
  'invalid-active-pane': {
    snapshot: { root: group('g', [tool('p')], 'zzz') },
    path: 'root.activePaneId',
  },
  'multiple-document-areas': {
    snapshot: {
      root: two(
        { type: 'documentArea', id: 'd1', panes: [] },
        { type: 'documentArea', id: 'd2', panes: [] },
      ),
    },
    path: 'root.children[1]',
  },
  'circular-reference': { snapshot: { root: loop }, path: 'root.children[0]' },
  'max-depth-exceeded': { snapshot: { root: deep } },
};

describe('F15 layout validation', () => {
  it('accepts a valid layout and a normalized model layout', () => {
    expect(validateLayout(valid())).toEqual({
      valid: true,
      errors: [],
      warnings: [],
      truncated: false,
    });
    const model = createDockModel(valid());
    expect(validateLayout(model.getLayout()).valid).toBe(true);
  });

  describe('one test per issue code', () => {
    for (const [code, { snapshot, path }] of Object.entries(cases)) {
      it(code, () => {
        const issue = find(all(snapshot), code);
        expect(issue).toBeDefined();
        if (path !== undefined) expect(issue?.path).toBe(path);
        expect(issue?.message).not.toBe('');
      });
    }

    it('custom-validator-failed', () => {
      const boom: CustomValidator = () => {
        throw new Error('boom');
      };
      const issue = find(all(valid(), { customValidators: [boom] }), 'custom-validator-failed');
      expect(issue?.severity).toBe('error');
      expect(issue?.message).toContain('boom');
    });

    it('internal-error', () => {
      const hostile = {
        get root(): unknown {
          throw new Error('getter exploded');
        },
      };
      const report = validateLayout(hostile);
      expect(find(report.errors, 'internal-error')).toBeDefined();
      expect(report.valid).toBe(false);
    });

    it('covers every documented code', () => {
      const covered = [...Object.keys(cases), 'custom-validator-failed', 'internal-error'];
      expect([...covered].sort()).toEqual([...validationIssueCodes].sort());
    });
  });

  it('paths resolve to the offending value', () => {
    const snapshot = {
      root: two(group('a', []), {
        type: 'split',
        sizes: [1],
        children: [group('b', []), group('c', [])],
      }),
    };
    const issue = find(all(snapshot), 'sizes-mismatch');
    expect(issue?.path).toBe('root.children[1].sizes');
    expect(resolveLayoutPath(snapshot, issue?.path ?? '')).toEqual([1]);
    expect(resolveLayoutPath(snapshot, 'root.nope.deeper')).toBeUndefined();
    expect(resolveLayoutPath(null, 'root')).toBeUndefined();
  });

  it('strict mode turns repairable warnings into errors', () => {
    const snapshot = { root: group('g', [tool('p')], 'zzz') };
    const lenient = validateLayout(snapshot);
    expect(lenient.valid).toBe(true);
    expect(lenient.warnings.map((i) => i.code)).toEqual(['invalid-active-pane']);
    const strict = validateLayout(snapshot, { validationMode: 'strict' });
    expect(strict.valid).toBe(false);
    expect(strict.errors.map((i) => i.code)).toEqual(['invalid-active-pane']);
  });

  it('keeps single-child-split a warning in strict mode', () => {
    const report = validateLayout(
      { root: { type: 'split', children: [group('g', [])] } },
      { validationMode: 'strict' },
    );
    expect(report.valid).toBe(true);
    expect(report.warnings.map((i) => i.code)).toEqual(['single-child-split']);
  });

  it('runs custom validators after built-ins and cannot remove issues', () => {
    const snapshot = { root: group('g', [{ kind: 'tool' }]) };
    const builtIn = all(snapshot).map((i) => i.code);
    const extra: CustomValidator = () => [
      { code: 'max-panes', path: 'root.panes', message: 'too many' },
      { code: 'soft', path: 'root', message: 'note', severity: 'warning' },
    ];
    const report = validateLayout(snapshot, { customValidators: [extra] });
    expect(report.errors.map((i) => i.code)).toEqual(['missing-pane-id', 'max-panes']);
    expect(report.warnings.map((i) => i.code)).toEqual(['soft']);
    expect(builtIn).toContain('missing-pane-id');
  });

  it('keeps validating after a custom validator throws and rejects malformed output', () => {
    const second = vi.fn(() => [{ code: 'ok', path: '', message: 'm' }]);
    const bad = (() => 'nope') as unknown as CustomValidator;
    const throwing: CustomValidator = () => {
      throw new Error('x');
    };
    const report = validateLayout(valid(), { customValidators: [throwing, bad, second] });
    expect(second).toHaveBeenCalledOnce();
    expect(report.errors.map((i) => i.code)).toEqual([
      'custom-validator-failed',
      'custom-validator-failed',
      'ok',
    ]);
  });

  it('skips custom validators for unsafe snapshots', () => {
    const spy = vi.fn(() => undefined);
    validateLayout(42, { customValidators: [spy] });
    validateLayout({ root: loop }, { customValidators: [spy] });
    expect(spy).not.toHaveBeenCalled();
  });

  it('caps the report and sets the truncation flag', () => {
    const panes = Array.from({ length: 5000 }, () => ({ kind: 'tool' }));
    const report = validateLayout({ root: group('g', panes) });
    expect(report.errors).toHaveLength(1000);
    expect(report.truncated).toBe(true);
    expect(report.valid).toBe(false);
  });

  it('stays invalid when the dropped issue was an error', () => {
    const report = validateLayout(
      { root: group('g', [{ id: 'a', kind: 'x' }, { kind: 'tool' }]) },
      { maxIssues: 1 },
    );
    expect(report.warnings).toHaveLength(1);
    expect(report.errors).toHaveLength(0);
    expect(report.truncated).toBe(true);
    expect(report.valid).toBe(false);
  });

  it('accepts trees below the depth limit', () => {
    let node: unknown = group('leaf', []);
    for (let i = 0; i < 50; i++) node = { type: 'split', children: [node] };
    expect(validateLayout({ root: node }).valid).toBe(true);
  });

  it('never throws on arbitrary input', () => {
    let seed = 12345;
    const rand = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 2 ** 32;
    };
    const leaves: unknown[] = [
      null, undefined, 0, -1, Number.NaN, Infinity, '', 'x', true, [], {},
      () => 1, Symbol('s'), 'split', 'tabs', 'horizontal',
    ];
    const keys = [
      'type', 'id', 'children', 'panes', 'sizes', 'orientation',
      'activePaneId', 'kind', 'root', 'schemaVersion', 'appVersion',
    ];
    const types = ['split', 'tabs', 'documentArea', 'x'];
    const gen = (depth: number): unknown => {
      const pick = rand();
      if (depth > 4 || pick < 0.25) return leaves[Math.floor(rand() * leaves.length)];
      if (pick < 0.4) return Array.from({ length: Math.floor(rand() * 3) }, () => gen(depth + 1));
      const obj: Record<string, unknown> = {};
      for (const key of keys) {
        if (rand() < 0.4) {
          obj[key] = key === 'type' ? types[Math.floor(rand() * types.length)] : gen(depth + 1);
        }
      }
      return obj;
    };
    for (let i = 0; i < 2000; i++) {
      const input = i % 2 === 0 ? gen(0) : { root: gen(0) };
      const report = validateLayout(input, {
        validationMode: i % 3 === 0 ? 'strict' : 'lenient',
      });
      expect(typeof report.valid).toBe('boolean');
      expect(report.valid).toBe(report.errors.length === 0);
    }
    const hostile = new Proxy({}, { get: () => { throw new Error('trap'); } });
    expect(validateLayout(hostile).valid).toBe(false);
    expect(validateLayout(Object.create(null)).valid).toBe(false);
  });
});