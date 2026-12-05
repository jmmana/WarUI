#!/usr/bin/env node
// SBOM (CycloneDX 1.5 and SPDX 2.3), license report and advisory audit for the published
// WarUI packages. Everything is derived from the installed dependency tree: nothing is invented.
// Usage: node scripts/supply-chain.mjs [--out dir] [--require-audit] [--exceptions file] [--allow MIT,ISC]
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/** SPDX identifiers whose terms are compatible with distributing an Apache-2.0 work. */
export const DEFAULT_ALLOWED_LICENSES = Object.freeze([
  '0BSD',
  'Apache-2.0',
  'BlueOak-1.0.0',
  'BSD-2-Clause',
  'BSD-3-Clause',
  'CC0-1.0',
  'ISC',
  'MIT',
  'Unlicense',
  'Zlib',
]);

/** Parses an SPDX license expression (OR, AND, WITH, parentheses) and tests it against an allowlist. */
export function licenseAllowed(expression, allowed = DEFAULT_ALLOWED_LICENSES) {
  if (typeof expression !== 'string' || !expression.trim()) return false;
  const allow = new Set(allowed.map((id) => id.toLowerCase()));
  const tokens = expression.match(/\(|\)|[^\s()]+/gu) ?? [];
  let pos = 0;
  const peek = () => tokens[pos];
  const next = () => tokens[pos++];
  function atom() {
    const token = next();
    if (token === undefined) throw new Error('unexpected end');
    if (token === '(') {
      const value = or();
      if (next() !== ')') throw new Error('missing )');
      return value;
    }
    if (['AND', 'OR', 'WITH', ')'].includes(token.toUpperCase()))
      throw new Error(`unexpected ${token}`);
    let id = token.replace(/\+$/u, '');
    if (peek()?.toUpperCase() === 'WITH') {
      next();
      next();
      // an exception clause narrows nothing we can verify, so the base license decides
    }
    return allow.has(id.toLowerCase());
  }
  function and() {
    let value = atom();
    while (peek()?.toUpperCase() === 'AND') {
      next();
      const right = atom();
      value = value && right;
    }
    return value;
  }
  function or() {
    let value = and();
    while (peek()?.toUpperCase() === 'OR') {
      next();
      const right = and();
      value = value || right;
    }
    return value;
  }
  try {
    const result = or();
    return pos === tokens.length && result;
  } catch {
    return false;
  }
}

export function normalizeLicense(pkg) {
  const field = pkg.license ?? pkg.licenses;
  if (typeof field === 'string') return field;
  if (field && typeof field === 'object' && !Array.isArray(field))
    return typeof field.type === 'string' ? field.type : undefined;
  if (Array.isArray(field)) {
    const ids = field
      .map((f) => (typeof f === 'string' ? f : f?.type))
      .filter(Boolean);
    return ids.length ? ids.join(' OR ') : undefined;
  }
  return undefined;
}

const purl = (c) =>
  `pkg:npm/${c.name.startsWith('@') ? `%40${c.name.slice(1)}` : c.name}@${c.version}`;

/** Flattens the output of `pnpm ls --json --depth Infinity`. Workspace packages and links are skipped. */
export function flattenPnpmTree(trees, scope, readManifest = defaultManifest) {
  const seen = new Map();
  const visit = (deps) => {
    for (const [name, info] of Object.entries(deps ?? {})) {
      if (!info || typeof info.version !== 'string') continue;
      if (/^(link|file|workspace):/u.test(info.version)) continue;
      const key = `${name}@${info.version}`;
      if (!seen.has(key)) {
        const manifest = info.path ? readManifest(info.path) : undefined;
        seen.set(key, {
          name,
          version: info.version,
          scope,
          license: manifest ? normalizeLicense(manifest) : undefined,
        });
        visit(info.dependencies);
      }
    }
  };
  for (const tree of trees) {
    visit(tree.dependencies);
    if (scope === 'dev') visit(tree.devDependencies);
  }
  return [...seen.values()];
}

function defaultManifest(path) {
  try {
    return JSON.parse(readFileSync(join(path, 'package.json'), 'utf8'));
  } catch {
    return undefined;
  }
}

/** Merges runtime and dev lists; a package present in both is runtime. */
export function mergeComponents(runtime, dev) {
  const map = new Map(runtime.map((c) => [`${c.name}@${c.version}`, c]));
  for (const c of dev)
    if (!map.has(`${c.name}@${c.version}`))
      map.set(`${c.name}@${c.version}`, c);
  return [...map.values()].sort((a, b) =>
    `${a.name}@${a.version}`.localeCompare(`${b.name}@${b.version}`),
  );
}

export function buildCycloneDx(components, root, now = new Date()) {
  return {
    bomFormat: 'CycloneDX',
    specVersion: '1.5',
    version: 1,
    metadata: {
      timestamp: now.toISOString(),
      component: { type: 'library', name: root.name, version: root.version },
      tools: {
        components: [{ type: 'application', name: 'warui-supply-chain' }],
      },
    },
    components: components.map((c) => ({
      type: 'library',
      'bom-ref': purl(c),
      name: c.name,
      version: c.version,
      purl: purl(c),
      scope: c.scope === 'runtime' ? 'required' : 'excluded',
      ...(c.license && { licenses: [{ expression: c.license }] }),
    })),
  };
}

export function buildSpdx(components, root, now = new Date()) {
  const id = (c) =>
    `SPDXRef-${c.name}-${c.version}`.replace(/[^A-Za-z0-9.-]/gu, '-');
  return {
    spdxVersion: 'SPDX-2.3',
    dataLicense: 'CC0-1.0',
    SPDXID: 'SPDXRef-DOCUMENT',
    name: `${root.name}-${root.version}`,
    documentNamespace: `https://github.com/jmmana/warui/spdx/${root.version}/${now.getTime()}`,
    creationInfo: {
      created: now.toISOString().replace(/\.\d+Z$/u, 'Z'),
      creators: ['Tool: warui-supply-chain'],
    },
    packages: [
      {
        SPDXID: 'SPDXRef-Root',
        name: root.name,
        versionInfo: root.version,
        downloadLocation: 'NOASSERTION',
        licenseConcluded: 'Apache-2.0',
        licenseDeclared: 'Apache-2.0',
        filesAnalyzed: false,
      },
      ...components.map((c) => ({
        SPDXID: id(c),
        name: c.name,
        versionInfo: c.version,
        downloadLocation: 'NOASSERTION',
        filesAnalyzed: false,
        licenseConcluded: 'NOASSERTION',
        licenseDeclared: c.license ?? 'NOASSERTION',
        externalRefs: [
          {
            referenceCategory: 'PACKAGE-MANAGER',
            referenceType: 'purl',
            referenceLocator: purl(c),
          },
        ],
      })),
    ],
    relationships: [
      {
        spdxElementId: 'SPDXRef-DOCUMENT',
        relationshipType: 'DESCRIBES',
        relatedSpdxElement: 'SPDXRef-Root',
      },
      ...components.map((c) => ({
        spdxElementId: 'SPDXRef-Root',
        relationshipType:
          c.scope === 'runtime' ? 'DEPENDS_ON' : 'DEV_DEPENDENCY_OF',
        relatedSpdxElement: id(c),
      })),
    ],
  };
}

const severityRank = { low: 1, moderate: 2, high: 3, critical: 4 };

/**
 * Release rules. Returns `violations` (block the release) and `warnings`.
 * - a runtime dependency with a license outside the allowlist, or no license, blocks;
 * - a high or critical advisory on a runtime dependency blocks unless an unexpired exception
 *   (`{ id, reason, expires }`) names the advisory id;
 * - with `requireAudit`, an unavailable audit blocks; otherwise it is reported as a warning.
 */
export function evaluateRelease({
  components,
  advisories,
  exceptions = [],
  allowedLicenses = DEFAULT_ALLOWED_LICENSES,
  requireAudit = false,
  now = new Date(),
}) {
  const violations = [];
  const warnings = [];
  for (const c of components) {
    if (c.scope !== 'runtime') continue;
    if (!c.license)
      violations.push({
        rule: 'license',
        package: `${c.name}@${c.version}`,
        message: 'No license declared.',
      });
    else if (!licenseAllowed(c.license, allowedLicenses))
      violations.push({
        rule: 'license',
        package: `${c.name}@${c.version}`,
        message: `License ${c.license} is not on the allowlist.`,
      });
  }
  if (advisories.status !== 'ok') {
    const entry = {
      rule: 'audit',
      message: `Advisory audit unavailable: ${advisories.reason ?? 'unknown reason'}.`,
    };
    (requireAudit ? violations : warnings).push(entry);
  } else {
    const runtime = new Set(
      components.filter((c) => c.scope === 'runtime').map((c) => c.name),
    );
    const valid = (e) =>
      e && e.reason && (!e.expires || new Date(e.expires) > now);
    for (const a of advisories.items) {
      if (!runtime.has(a.package)) continue;
      if ((severityRank[a.severity] ?? 0) < severityRank.high) continue;
      const exception = exceptions.find((e) => e.id === a.id);
      if (valid(exception)) {
        warnings.push({
          rule: 'advisory',
          package: a.package,
          message: `${a.id} (${a.severity}) excepted: ${exception.reason}`,
        });
      } else
        violations.push({
          rule: 'advisory',
          package: a.package,
          message: `${a.id} (${a.severity}): ${a.title ?? 'no title'}`,
        });
    }
  }
  return { violations, warnings };
}

/** Parses `pnpm audit --json` output into the shape evaluateRelease expects. */
export function parseAudit(output) {
  let data;
  try {
    data = JSON.parse(output);
  } catch {
    return {
      status: 'unavailable',
      reason: 'audit output was not JSON',
      items: [],
    };
  }
  if (data?.error)
    return {
      status: 'unavailable',
      reason: String(data.error.message ?? data.error.code ?? 'error'),
      items: [],
    };
  const items = Object.values(data?.advisories ?? {})
    .map((a) => ({
      id: String(a.github_advisory_id ?? a.id),
      package: a.module_name,
      severity: a.severity,
      title: a.title,
      withdrawn: Boolean(a.withdrawn),
    }))
    .filter((a) => !a.withdrawn);
  return { status: 'ok', items };
}

const sha256 = (text) => createHash('sha256').update(text).digest('hex');

function run(cmd, args, cwd) {
  return execFileSync(cmd, args, {
    cwd,
    encoding: 'utf8',
    maxBuffer: 256 * 1024 * 1024,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
}

export function main(
  argv = process.argv.slice(2),
  root = resolve(fileURLToPath(new URL('..', import.meta.url))),
) {
  const flag = (name) => argv.includes(name);
  const value = (name) =>
    argv.includes(name) ? argv[argv.indexOf(name) + 1] : undefined;
  const out = resolve(value('--out') ?? join(root, 'supply-chain'));
  const allowed = value('--allow')?.split(',') ?? DEFAULT_ALLOWED_LICENSES;
  const exceptionsFile =
    value('--exceptions') ?? join(root, 'supply-chain-exceptions.json');
  const exceptions = existsSync(exceptionsFile)
    ? JSON.parse(readFileSync(exceptionsFile, 'utf8'))
    : [];
  const publishable = [
    'core',
    'components',
    'themes',
    'react',
    'angular',
    'vue',
  ];
  const filters = publishable.flatMap((n) => ['--filter', `./packages/${n}`]);
  const list = (extra) =>
    JSON.parse(
      run(
        'pnpm',
        ['ls', '--json', '--depth', 'Infinity', ...filters, ...extra],
        root,
      ),
    );
  const runtime = flattenPnpmTree(list(['--prod']), 'runtime');
  const dev = flattenPnpmTree(list([]), 'dev');
  const components = mergeComponents(runtime, dev);
  const rootPkg = JSON.parse(
    readFileSync(join(root, 'packages/core/package.json'), 'utf8'),
  );
  let advisories;
  try {
    advisories = parseAudit(run('pnpm', ['audit', '--json', '--prod'], root));
  } catch (error) {
    // pnpm audit exits non-zero when it finds advisories, and still prints the JSON report.
    const stdout = error?.stdout?.toString?.() ?? '';
    advisories = stdout
      ? parseAudit(stdout)
      : {
          status: 'unavailable',
          reason: String(error?.message ?? error).split('\n')[0],
          items: [],
        };
  }
  const verdict = evaluateRelease({
    components,
    advisories,
    exceptions,
    allowedLicenses: allowed,
    requireAudit: flag('--require-audit'),
  });
  const files = {
    'sbom.cdx.json': buildCycloneDx(components, rootPkg),
    'sbom.spdx.json': buildSpdx(components, rootPkg),
    'licenses.json': {
      basis:
        'Installed dependency tree of the published packages (pnpm ls), including peer dependencies resolved in the workspace.',
      allowlist: allowed,
      version: rootPkg.version,
      runtimeCount: components.filter((c) => c.scope === 'runtime').length,
      advisoryStatus: advisories.status,
      components: components.map(({ name, version, scope, license }) => ({
        name,
        version,
        scope,
        license: license ?? null,
        allowed: license ? licenseAllowed(license, allowed) : false,
        advisories: advisories.items
          .filter((a) => a.package === name)
          .map((a) => ({ id: a.id, severity: a.severity })),
      })),
    },
    'audit-report.json': { advisories, exceptions, ...verdict },
  };
  mkdirSync(out, { recursive: true });
  const sums = [];
  for (const [name, content] of Object.entries(files)) {
    const text = `${JSON.stringify(content, null, 2)}\n`;
    writeFileSync(join(out, name), text);
    sums.push(`${sha256(text)}  ${name}`);
  }
  writeFileSync(join(out, 'SHA256SUMS'), `${sums.join('\n')}\n`);
  const runtimeCount = files['licenses.json'].runtimeCount;
  console.log(
    `Runtime dependencies: ${runtimeCount}. Total components: ${components.length}. Advisory audit: ${advisories.status}${advisories.status === 'ok' ? ` (${advisories.items.length} advisories)` : ` (${advisories.reason})`}.`,
  );
  for (const w of verdict.warnings) console.warn(`warning: ${w.message}`);
  for (const v of verdict.violations)
    console.error(`violation: ${v.package ?? ''} ${v.message}`.trim());
  return verdict.violations.length ? 1 : 0;
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
)
  process.exit(main());
