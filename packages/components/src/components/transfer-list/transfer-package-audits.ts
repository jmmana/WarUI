
import type { TransferPackageJson, TransferApiReport, TransferDeprecation } from './transfer-package-types.js';

/** Handles transfer sri. */
export async function handleTransferSri(content: string): Promise<string> {
  const data = new TextEncoder().encode(content);
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-384', data));
  let bin = '';
  for (const b of hash) bin += String.fromCharCode(b);
  return `sha384-${btoa(bin)}`;
}

/** Handles transfer sri manifest. */
export async function handleTransferSriManifest(
  files: Record<string, string>,
): Promise<Record<string, string>> {
  const out: Record<string, string> = {};
  for (const [name, text] of Object.entries(files))
    out[name] = await handleTransferSri(text);
  return out;
}

/** Subpaths missing one of the wanted conditions. */
export function handleTransferExportsCheck(
  pkg: TransferPackageJson,
  wanted: readonly string[] = ['import', 'require', 'types'],
): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const [sub, value] of Object.entries(pkg.exports ?? {})) {
    if (typeof value === 'string') continue;
    const miss = wanted.filter((c) => !(c in value));
    if (miss.length) out[sub] = miss;
  }
  return out;
}

/** Handles transfer side effects check. */
export function handleTransferSideEffectsCheck(
  pkg: TransferPackageJson,
  allowed: RegExp = /\.css$|war-[^/]*\.js$|index\.js$|ssr\.js$|autocomplete(?:-feature-[^/]*)?\.js$|\/(?:features|locales)\/[^/]*\.js$/,
): boolean {
  if (pkg.sideEffects === false) return true;
  return (
    Array.isArray(pkg.sideEffects) &&
    pkg.sideEffects.every((e) => allowed.test(e))
  );
}

/** Handles transfer budget check. */
export function handleTransferBudgetCheck(
  sizes: Record<string, number>,
  budgets: Record<string, number>,
): string[] {
  return Object.keys(sizes).filter(
    (k) => budgets[k] === undefined || (sizes[k] ?? 0) > (budgets[k] ?? 0),
  );
}

/** Handles transfer dependency audit. */
export function handleTransferDependencyAudit(pkg: TransferPackageJson): {
  ok: boolean;
  offenders: string[];
} {
  const offenders = Object.keys(pkg.dependencies ?? {});
  return { ok: offenders.length === 0, offenders };
}

/** Handles transfer peer audit. */
export function handleTransferPeerAudit(
  pkg: TransferPackageJson,
  name: string,
): boolean {
  return (
    name in (pkg.peerDependencies ?? {}) && !(name in (pkg.dependencies ?? {}))
  );
}

/** Handles transfer source audit. */
export function handleTransferSourceAudit(
  sources: Record<string, string>,
  pattern: RegExp,
): string[] {
  return Object.entries(sources)
    .filter(([, text]) => pattern.test(text))
    .map(([name]) => name);
}

/** Handles transfer license banner. */
export const handleTransferLicenseBanner = (version: string): string =>
  `/*! @warlockcode/warui transfer-list v${version} | SPDX-License-Identifier: Apache-2.0 */`;

/** Handles transfer has banner. */
export const handleTransferHasBanner = (code: string): boolean =>
  /^\/\*![^]*SPDX-License-Identifier: Apache-2\.0/.test(code);

/** Members removed or whose signature changed are breaking. */
export function handleTransferApiDiff(
  prev: TransferApiReport,
  next: TransferApiReport,
): { breaking: string[]; added: string[] } {
  return {
    breaking: Object.keys(prev).filter(
      (k) => next[k] === undefined || next[k] !== prev[k],
    ),
    added: Object.keys(next).filter((k) => prev[k] === undefined),
  };
}

const parse = (v: string): [number, number, number] => {
  const [a = 0, b = 0, c = 0] = v.split('.').map(Number);
  return [a, b, c];
};

/** Handles transfer semver gate. */
export function handleTransferSemverGate(
  prev: string,
  next: string,
  diff: { breaking: string[] },
): boolean {
  return diff.breaking.length === 0 || parse(next)[0] > parse(prev)[0];
}

/** Handles transfer can remove. */
export function handleTransferCanRemove(
  dep: TransferDeprecation,
  version: string,
): boolean {
  const [sm, sn] = parse(dep.since);
  const [vm, vn] = parse(version);
  const [rm] = parse(dep.removeIn);
  return vm >= rm && (vm > sm || vn > sn);
}

/** Deprecation registry per instance; each name warns once. */
export function createTransferDeprecations(
  aliases: Record<string, string>,
  warn: (m: string) => void = (m) => console.warn(m),
) {
  const warned = new Set<string>();
  return {
    resolve(name: string): string {
      const to = aliases[name];
      if (to !== undefined && !warned.has(name)) {
        warned.add(name);
        warn(`war-transfer-list: "${name}" is deprecated, use "${to}"`);
      }
      return to ?? name;
    },
  };
}
