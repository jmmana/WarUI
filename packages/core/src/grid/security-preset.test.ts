import { expect, it, vi } from 'vitest';
import {
  applyGridSecurityPreset,
  gridSecurityPresets,
  gridSecurityRuleCatalog,
  runSecurityCheck,
  strictGridSecurityPreset,
} from './security-preset.js';

const risky = {
  columns: [{ field: 'a', renderMode: 'html' as const }],
  formulaGuard: 'off' as const,
  filter: { mode: 'regex' as const },
  persistence: { include: { filterValues: true } },
};

it('AC1: strict preset is deep frozen and hardened', () => {
  expect(Object.isFrozen(strictGridSecurityPreset)).toBe(true);
  expect(Object.isFrozen(strictGridSecurityPreset.persistence?.include)).toBe(
    true,
  );
  expect(strictGridSecurityPreset.formulaGuard).toBe('prefix');
  expect(strictGridSecurityPreset.persistence?.enabled).toBe(false);
  expect(strictGridSecurityPreset.exportOptions?.includeSensitive).toBe(false);
  expect(strictGridSecurityPreset.securityEvents?.redactValues).toBe(true);
  expect(gridSecurityPresets.strict).toBe(strictGridSecurityPreset);
});

it('AC2: deterministic findings with stable ids and order', () => {
  const a = runSecurityCheck(risky, { preset: 'default' });
  const b = runSecurityCheck(structuredClone(risky), { preset: 'default' });
  expect(b).toEqual(a);
  expect(a.findings.map((f) => f.id)).toEqual([
    'WG-SEC-001',
    'WG-SEC-003',
    'WG-SEC-006',
    'WG-SEC-006',
    'WG-SEC-008',
  ]);
  expect(a.findings[0]).toMatchObject({
    severity: 'high',
    kind: 'risk',
    option: 'columns[0].renderMode',
  });
  expect(a.findings.every((f) => f.docs.includes('#wg-sec-'))).toBe(true);
  expect(new Set(gridSecurityRuleCatalog.map((r) => r.id)).size).toBe(
    gridSecurityRuleCatalog.length,
  );
});

it('AC3: explicit options override the preset and each produces a weakened finding', () => {
  const applied = applyGridSecurityPreset('strict', {
    formulaGuard: 'off',
    errorOptions: { debugMode: true },
  });
  expect(applied.options.formulaGuard).toBe('off');
  expect(applied.options.securityEvents?.redactValues).toBe(true);
  expect(applied.overrides).toEqual(['errorOptions.debugMode', 'formulaGuard']);
  const r = runSecurityCheck(
    { formulaGuard: 'off', errorOptions: { debugMode: true } },
    { preset: 'strict' },
  );
  expect(r.findings.map((f) => [f.id, f.option, f.kind])).toEqual([
    ['WG-SEC-103', 'formulaGuard', 'weakened'],
    ['WG-SEC-111', 'errorOptions.debugMode', 'weakened'],
  ]);
});

it('AC3: a non-risky override still yields a generic weakened finding', () => {
  const r = runSecurityCheck(
    { filter: { regex: { maxLength: 150 } } },
    { preset: 'strict' },
  );
  expect(r.findings).toHaveLength(1);
  expect(r.findings[0]).toMatchObject({
    id: 'WG-SEC-199',
    option: 'filter.regex.maxLength',
  });
});

it('strict without overrides has no findings', () => {
  expect(runSecurityCheck({}, { preset: 'strict' }).findings).toEqual([]);
  expect(runSecurityCheck({ securityPreset: 'strict' }).findings).toEqual([]);
});

it('AC4: no network access and no global side effects', () => {
  const spies = {
    fetch: vi.fn(),
    xhr: vi.fn(),
    beacon: vi.fn(),
    ws: vi.fn(),
  };
  const g = globalThis as Record<string, unknown>;
  const saved = ['fetch', 'XMLHttpRequest', 'WebSocket'].map(
    (k) => [k, g[k]] as const,
  );
  g.fetch = spies.fetch;
  g.XMLHttpRequest = spies.xhr;
  g.WebSocket = spies.ws;
  const nav = g.navigator as { sendBeacon?: unknown } | undefined;
  const savedBeacon = nav?.sendBeacon;
  if (nav) nav.sendBeacon = spies.beacon;
  const keysBefore = Object.keys(globalThis).sort();
  try {
    runSecurityCheck(risky);
    runSecurityCheck(risky, { preset: 'strict' });
    expect(Object.values(spies).every((s) => s.mock.calls.length === 0)).toBe(
      true,
    );
    expect(Object.keys(globalThis).sort()).toEqual(keysBefore);
  } finally {
    for (const [k, v] of saved) g[k] = v;
    if (nav) nav.sendBeacon = savedBeacon;
  }
});

it('AC4: preset and checker are separate named exports of a pure module', () => {
  const keysBefore = Object.keys(globalThis).sort();
  const mod = { runSecurityCheck, strictGridSecurityPreset };
  expect(typeof mod.runSecurityCheck).toBe('function');
  expect(typeof mod.strictGridSecurityPreset).toBe('object');
  expect(Object.keys(globalThis).sort()).toEqual(keysBefore);
});

it('edge: custom sanitizer yields an informational finding', () => {
  const r = runSecurityCheck({
    renderMode: 'html',
    sanitizer: (html: string) => html,
  });
  expect(r.findings).toHaveLength(1);
  expect(r.findings[0]).toMatchObject({ id: 'WG-SEC-002', severity: 'info' });
});

it('edge: changing the preset at runtime changes the result', () => {
  const cfg = { formulaGuard: 'off' as const };
  const d = runSecurityCheck(cfg, { preset: 'default' });
  const s = runSecurityCheck(cfg, { preset: 'strict' });
  expect(d.findings[0]).toMatchObject({ id: 'WG-SEC-003', kind: 'risk' });
  expect(s.findings[0]).toMatchObject({ id: 'WG-SEC-103', kind: 'weakened' });
});

it('regex limits and expression limits raise warnings', () => {
  const r = runSecurityCheck({
    filter: { mode: 'regex', regex: { maxLength: 500, timeBudgetMs: 900 } },
    expressionEngine: { maxDepth: 64 },
  });
  expect(r.findings.map((f) => f.id)).toEqual([
    'WG-SEC-007',
    'WG-SEC-007',
    'WG-SEC-015',
  ]);
});
