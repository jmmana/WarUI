/** Gets transfer sri. */
export async function getTransferSri(content: string): Promise<string> {
  const data = new TextEncoder().encode(content);
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-384', data));
  let bin = '';
  for (const b of hash) bin += String.fromCharCode(b);
  return `sha384-${btoa(bin)}`;
}

/** Gets transfer sri manifest. */
export async function getTransferSriManifest(
  files: Record<string, string>,
): Promise<Record<string, string>> {
  const out: Record<string, string> = {};
  for (const [name, text] of Object.entries(files))
    out[name] = await getTransferSri(text);
  return out;
}


export interface TransferPackageJson {
  dependencies?: Record<string, string>;
  peerDependencies?: Record<string, string>;
  peerDependenciesMeta?: Record<string, { optional?: boolean }>;
  sideEffects?: boolean | string[];
  license?: string;
  exports?: Record<string, string | Record<string, string>>;
}

/** Subpaths missing one of the wanted conditions. */
export function getTransferExportsCheck(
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

/** Gets transfer side effects check. */
export function getTransferSideEffectsCheck(
  pkg: TransferPackageJson,
  allowed: RegExp = /\.css$|war-[^/]*\.js$|index\.js$|ssr\.js$|autocomplete(?:-feature-[^/]*)?\.js$|\/(?:features|locales)\/[^/]*\.js$/,
): boolean {
  if (pkg.sideEffects === false) return true;
  return (
    Array.isArray(pkg.sideEffects) &&
    pkg.sideEffects.every((e) => allowed.test(e))
  );
}

/** Gets transfer budget check. */
export function getTransferBudgetCheck(
  sizes: Record<string, number>,
  budgets: Record<string, number>,
): string[] {
  return Object.keys(sizes).filter(
    (k) => budgets[k] === undefined || (sizes[k] ?? 0) > (budgets[k] ?? 0),
  );
}

/** Gets transfer dependency audit. */
export function getTransferDependencyAudit(pkg: TransferPackageJson): {
  ok: boolean;
  offenders: string[];
} {
  const offenders = Object.keys(pkg.dependencies ?? {});
  return { ok: offenders.length === 0, offenders };
}

/** Gets transfer peer audit. */
export function getTransferPeerAudit(
  pkg: TransferPackageJson,
  name: string,
): boolean {
  return (
    name in (pkg.peerDependencies ?? {}) && !(name in (pkg.dependencies ?? {}))
  );
}

/** Gets transfer source audit. */
export function getTransferSourceAudit(
  sources: Record<string, string>,
  pattern: RegExp,
): string[] {
  return Object.entries(sources)
    .filter(([, text]) => pattern.test(text))
    .map(([name]) => name);
}
