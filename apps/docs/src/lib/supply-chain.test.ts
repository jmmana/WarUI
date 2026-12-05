import { expect, it } from 'vitest';
import {
  buildCycloneDx,
  buildSpdx,
  evaluateRelease,
  flattenPnpmTree,
  licenseAllowed,
  mergeComponents,
  normalizeLicense,
  parseAudit,
} from '../../../../scripts/supply-chain.mjs';

const root = { name: '@warlockcode/warui-core', version: '1.2.3' };
const runtime = (name: string, license?: string) => ({
  name,
  version: '1.0.0',
  scope: 'runtime' as const,
  license,
});

it('evaluates SPDX expressions against the allowlist', () => {
  expect(licenseAllowed('MIT')).toBe(true);
  expect(licenseAllowed('(MIT OR GPL-3.0-only)')).toBe(true);
  expect(licenseAllowed('MIT AND GPL-3.0-only')).toBe(false);
  expect(licenseAllowed('GPL-3.0-only')).toBe(false);
  expect(licenseAllowed('AGPL-3.0-or-later')).toBe(false);
  expect(licenseAllowed('Apache-2.0 WITH LLVM-exception')).toBe(true);
  expect(licenseAllowed('(MIT AND (ISC OR GPL-2.0))')).toBe(true);
  expect(licenseAllowed('')).toBe(false);
  expect(licenseAllowed('MIT OR')).toBe(false);
  expect(licenseAllowed(undefined)).toBe(false);
  expect(licenseAllowed('SEE LICENSE IN file')).toBe(false);
  expect(licenseAllowed('MIT', ['ISC'])).toBe(false);
});

it('normalizes legacy license fields', () => {
  expect(normalizeLicense({ license: 'MIT' })).toBe('MIT');
  expect(normalizeLicense({ license: { type: 'ISC' } })).toBe('ISC');
  expect(
    normalizeLicense({ licenses: [{ type: 'MIT' }, { type: 'Apache-2.0' }] }),
  ).toBe('MIT OR Apache-2.0');
  expect(normalizeLicense({})).toBeUndefined();
});

it('blocks the release on a disallowed or missing runtime license (fixture)', () => {
  const audit = { status: 'ok' as const, items: [] };
  const bad = evaluateRelease({
    components: [runtime('a', 'MIT'), runtime('b', 'GPL-3.0-only')],
    advisories: audit,
  });
  expect(bad.violations).toEqual([
    expect.objectContaining({ rule: 'license', package: 'b@1.0.0' }),
  ]);
  expect(
    evaluateRelease({ components: [runtime('c')], advisories: audit })
      .violations,
  ).toHaveLength(1);
  const dev = evaluateRelease({
    components: [{ ...runtime('d', 'GPL-3.0-only'), scope: 'dev' }],
    advisories: audit,
  });
  expect(dev.violations).toEqual([]);
  expect(
    evaluateRelease({ components: [runtime('a', 'MIT')], advisories: audit })
      .violations,
  ).toEqual([]);
});

it('blocks on high or critical runtime advisories unless a valid exception exists', () => {
  const items = [
    { id: 'GHSA-1', package: 'a', severity: 'high', title: 'bad' },
    { id: 'GHSA-2', package: 'a', severity: 'low', title: 'meh' },
    { id: 'GHSA-3', package: 'devonly', severity: 'critical', title: 'dev' },
  ];
  const components = [
    runtime('a', 'MIT'),
    { ...runtime('devonly', 'MIT'), scope: 'dev' as const },
  ];
  const advisories = { status: 'ok' as const, items };
  expect(evaluateRelease({ components, advisories }).violations).toEqual([
    expect.objectContaining({ rule: 'advisory' }),
  ]);
  const now = new Date('2026-01-01');
  const excepted = evaluateRelease({
    components,
    advisories,
    exceptions: [
      { id: 'GHSA-1', reason: 'not reachable', expires: '2026-06-01' },
    ],
    now,
  });
  expect(excepted.violations).toEqual([]);
  expect(excepted.warnings[0]?.message).toContain('not reachable');
  const expired = evaluateRelease({
    components,
    advisories,
    exceptions: [{ id: 'GHSA-1', reason: 'x', expires: '2025-01-01' }],
    now,
  });
  expect(expired.violations).toHaveLength(1);
  const noReason = evaluateRelease({
    components,
    advisories,
    exceptions: [{ id: 'GHSA-1', reason: '' }],
    now,
  });
  expect(noReason.violations).toHaveLength(1);
});

it('reports an unavailable audit honestly and fails only when required', () => {
  const advisories = {
    status: 'unavailable' as const,
    reason: 'offline',
    items: [],
  };
  const optional = evaluateRelease({ components: [], advisories });
  expect(optional.violations).toEqual([]);
  expect(optional.warnings[0]?.message).toContain('offline');
  expect(
    evaluateRelease({ components: [], advisories, requireAudit: true })
      .violations,
  ).toHaveLength(1);
});

it('parses pnpm audit output and ignores withdrawn advisories', () => {
  const out = JSON.stringify({
    advisories: {
      1: {
        github_advisory_id: 'GHSA-x',
        module_name: 'p',
        severity: 'high',
        title: 't',
      },
      2: { id: 2, module_name: 'q', severity: 'high', withdrawn: '2024-01-01' },
    },
  });
  expect(parseAudit(out)).toEqual({
    status: 'ok',
    items: [
      {
        id: 'GHSA-x',
        package: 'p',
        severity: 'high',
        title: 't',
        withdrawn: false,
      },
    ],
  });
  expect(parseAudit('not json').status).toBe('unavailable');
  expect(
    parseAudit(JSON.stringify({ error: { message: 'ENOTFOUND' } })),
  ).toMatchObject({ status: 'unavailable', reason: 'ENOTFOUND' });
});

it('flattens the pnpm tree, skips workspace links and merges scopes', () => {
  const manifests: Record<string, unknown> = {
    '/a': { license: 'MIT' },
    '/b': { license: 'ISC' },
  };
  const tree = [
    {
      dependencies: {
        a: {
          version: '1.0.0',
          path: '/a',
          dependencies: { b: { version: '2.0.0', path: '/b' } },
        },
        local: { version: 'link:../core' },
      },
    },
  ];
  const flat = flattenPnpmTree(tree, 'runtime', (p) => manifests[p]);
  expect(flat.map((c) => `${c.name}@${c.version}:${c.license}`)).toEqual([
    'a@1.0.0:MIT',
    'b@2.0.0:ISC',
  ]);
  const merged = mergeComponents(flat, [
    { name: 'a', version: '1.0.0', scope: 'dev', license: 'MIT' },
    { name: 'z', version: '1.0.0', scope: 'dev' },
  ]);
  expect(merged.map((c) => `${c.name}:${c.scope}`)).toEqual([
    'a:runtime',
    'b:runtime',
    'z:dev',
  ]);
});

it('emits CycloneDX and SPDX documents with purls and licenses', () => {
  const components = [
    runtime('@scope/pkg', 'MIT'),
    { ...runtime('plain'), scope: 'dev' as const },
  ];
  const cdx = buildCycloneDx(components, root, new Date(0));
  expect(cdx).toMatchObject({ bomFormat: 'CycloneDX', specVersion: '1.5' });
  expect(cdx.components[0]).toMatchObject({
    purl: 'pkg:npm/%40scope/pkg@1.0.0',
    scope: 'required',
    licenses: [{ expression: 'MIT' }],
  });
  expect(cdx.components[1]?.scope).toBe('excluded');
  expect(cdx.components[1]?.licenses).toBeUndefined();
  const spdx = buildSpdx(components, root, new Date(0));
  expect(spdx.spdxVersion).toBe('SPDX-2.3');
  expect(spdx.packages.map((p) => p.licenseDeclared)).toEqual([
    'Apache-2.0',
    'MIT',
    'NOASSERTION',
  ]);
  expect(spdx.relationships).toHaveLength(3);
});
