export async function transferSri(content: string): Promise<string> {
  const data = new TextEncoder().encode(content);
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-384', data));
  let bin = '';
  for (const b of hash) bin += String.fromCharCode(b);
  return `sha384-${btoa(bin)}`;
}

export async function transferSriManifest(
  files: Record<string, string>,
): Promise<Record<string, string>> {
  const out: Record<string, string> = {};
  for (const [name, text] of Object.entries(files))
    out[name] = await transferSri(text);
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
export function transferExportsCheck(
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

export function transferSideEffectsCheck(
  pkg: TransferPackageJson,
  allowed: RegExp = /\.css$|war-[^/]*\.js$|index\.js$|ssr\.js$|autocomplete(?:-feature-[^/]*)?\.js$|\/(?:features|locales)\/[^/]*\.js$/,
): boolean {
  if (pkg.sideEffects === false) return true;
  return (
    Array.isArray(pkg.sideEffects) &&
    pkg.sideEffects.every((e) => allowed.test(e))
  );
}

export function transferBudgetCheck(
  sizes: Record<string, number>,
  budgets: Record<string, number>,
): string[] {
  return Object.keys(sizes).filter(
    (k) => budgets[k] === undefined || (sizes[k] ?? 0) > (budgets[k] ?? 0),
  );
}

export function transferDependencyAudit(pkg: TransferPackageJson): {
  ok: boolean;
  offenders: string[];
} {
  const offenders = Object.keys(pkg.dependencies ?? {});
  return { ok: offenders.length === 0, offenders };
}

export function transferPeerAudit(
  pkg: TransferPackageJson,
  name: string,
): boolean {
  return (
    name in (pkg.peerDependencies ?? {}) && !(name in (pkg.dependencies ?? {}))
  );
}

export function transferSourceAudit(
  sources: Record<string, string>,
  pattern: RegExp,
): string[] {
  return Object.entries(sources)
    .filter(([, text]) => pattern.test(text))
    .map(([name]) => name);
}

/** Counts network calls made while the callback runs. */
export async function transferNetworkAudit(
  run: () => Promise<void> | void,
): Promise<number> {
  const g = globalThis as unknown as Record<string, unknown>;
  let calls = 0;
  const saved = {
    fetch: g['fetch'],
    beacon: (g['navigator'] as Record<string, unknown> | undefined)?.[
      'sendBeacon'
    ],
    xhr: g['XMLHttpRequest'],
  };
  g['fetch'] = () => {
    calls++;
    return Promise.reject(new Error('network'));
  };
  g['XMLHttpRequest'] = class {
    constructor() {
      calls++;
    }
  };
  const nav = g['navigator'] as Record<string, unknown> | undefined;
  if (nav) nav['sendBeacon'] = () => (calls++, false);
  try {
    await run();
  } finally {
    g['fetch'] = saved.fetch;
    g['XMLHttpRequest'] = saved.xhr;
    if (nav) nav['sendBeacon'] = saved.beacon;
  }
  return calls;
}
