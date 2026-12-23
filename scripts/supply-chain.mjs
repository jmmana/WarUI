#!/usr/bin/env node
// SBOM (CycloneDX 1.5 and SPDX 2.3), license report and advisory audit for the published
// WarUI packages. Everything is derived from the installed dependency tree: nothing is invented.
// Usage: node scripts/supply-chain.mjs [--out dir] [--require-audit] [--exceptions file] [--allow MIT,ISC]
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEFAULT_ALLOWED_LICENSES, licenseAllowed, normalizeLicense } from './supply-chain-licenses.mjs';
import { flattenPnpmTree, mergeComponents, buildCycloneDx, buildSpdx } from './supply-chain-sbom.mjs';
import { evaluateRelease, parseAudit } from './supply-chain-audit.mjs';

const sha256 = (text) => createHash('sha256').update(text).digest('hex');

function run(cmd, args, cwd) {
  return execFileSync(cmd, args, {
    cwd,
    encoding: 'utf8',
    maxBuffer: 256 * 1024 * 1024,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
}

/** Reads the command-line options of the report. */
function readOptions(argv, root) {
  const flag = (name) => argv.includes(name);
  const value = (name) =>
    argv.includes(name) ? argv[argv.indexOf(name) + 1] : undefined;
  const exceptionsFile =
    value('--exceptions') ?? join(root, 'supply-chain-exceptions.json');
  return {
    out: resolve(value('--out') ?? join(root, 'supply-chain')),
    allowed: value('--allow')?.split(',') ?? DEFAULT_ALLOWED_LICENSES,
    exceptions: existsSync(exceptionsFile)
      ? JSON.parse(readFileSync(exceptionsFile, 'utf8'))
      : [],
    requireAudit: flag('--require-audit'),
  };
}

/** Lists the runtime and dev components of the published packages. */
function listComponents(root) {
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
  return mergeComponents(runtime, dev);
}

/** Runs the advisory audit and reads its report. */
function readAdvisories(root) {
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
  return advisories;
}

/** Builds the content of every report file. */
function buildReportFiles({ components, advisories, exceptions, allowed, verdict, rootPkg }) {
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
  return files;
}

/** Writes the report files and their checksums. */
function writeReport(out, files) {
  mkdirSync(out, { recursive: true });
  const sums = [];
  for (const [name, content] of Object.entries(files)) {
    const text = `${JSON.stringify(content, null, 2)}\n`;
    writeFileSync(join(out, name), text);
    sums.push(`${sha256(text)}  ${name}`);
  }
  writeFileSync(join(out, 'SHA256SUMS'), `${sums.join('\n')}\n`);
}

export function main(
  argv = process.argv.slice(2),
  root = resolve(fileURLToPath(new URL('..', import.meta.url))),
) {
  const { out, allowed, exceptions, requireAudit } = readOptions(argv, root);
  const components = listComponents(root);
  const rootPkg = JSON.parse(
    readFileSync(join(root, 'packages/core/package.json'), 'utf8'),
  );
  const advisories = readAdvisories(root);
  const verdict = evaluateRelease({
    components,
    advisories,
    exceptions,
    allowedLicenses: allowed,
    requireAudit,
  });
  const files = buildReportFiles({ components, advisories, exceptions, allowed, verdict, rootPkg });
  writeReport(out, files);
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

export { DEFAULT_ALLOWED_LICENSES, licenseAllowed, normalizeLicense } from './supply-chain-licenses.mjs';

export { flattenPnpmTree, mergeComponents, buildCycloneDx, buildSpdx } from './supply-chain-sbom.mjs';

export { evaluateRelease, parseAudit } from './supply-chain-audit.mjs';
