/**
 * Apache-2.0 compliance and zero telemetry (A14-F21): a network audit that
 * records every request a block of code starts, a license check against an
 * allow list, a CycloneDX SBOM generator and a scan that finds license-key or
 * feature-gating code. The grid itself contains none of these code paths.
 */
export interface TreeNetworkRequest {
  api: string;
  target: string;
}

const describe = (value: unknown): string =>
  typeof value === 'string'
    ? value
    : value instanceof URL
      ? value.href
      : typeof value === 'object' && value !== null && 'url' in value
        ? String((value as { url: unknown }).url)
        : '';

/**
 * Runs `work` while recording fetch, XMLHttpRequest, sendBeacon, WebSocket and
 * EventSource use, then restores everything. An empty list means the code
 * started no request.
 */
export async function treeNetworkAudit(
  work: () => void | Promise<void>,
): Promise<TreeNetworkRequest[]> {
  const requests: TreeNetworkRequest[] = [];
  const g = globalThis as unknown as Record<string, unknown>;
  const restore: (() => void)[] = [];
  const wrap = (obj: Record<string, unknown>, name: string, label: string) => {
    const original = obj[name];
    if (typeof original !== 'function') return;
    obj[name] = function (this: unknown, ...args: unknown[]) {
      requests.push({ api: label, target: describe(args[0] ?? args[1]) });
      return (original as (...a: unknown[]) => unknown).apply(this, args);
    };
    restore.push(() => {
      obj[name] = original;
    });
  };
  wrap(g, 'fetch', 'fetch');
  if (typeof XMLHttpRequest !== 'undefined')
    wrap(
      XMLHttpRequest.prototype as unknown as Record<string, unknown>,
      'open',
      'XMLHttpRequest',
    );
  if (typeof navigator !== 'undefined')
    wrap(
      navigator as unknown as Record<string, unknown>,
      'sendBeacon',
      'sendBeacon',
    );
  for (const ctor of ['WebSocket', 'EventSource']) {
    const original = g[ctor];
    if (typeof original !== 'function') continue;
    g[ctor] = new Proxy(original as new (...a: unknown[]) => unknown, {
      construct(target, args: unknown[]) {
        requests.push({ api: ctor, target: describe(args[0]) });
        return Reflect.construct(target, args) as object;
      },
    });
    restore.push(() => {
      g[ctor] = original;
    });
  }
  try {
    await work();
  } finally {
    for (const r of restore.reverse()) r();
  }
  return requests;
}

export interface TreeLicensedPackage {
  name: string;
  version: string;
  license: string;
  purl?: string;
}

export interface TreeLicenseFile {
  project: string;
  license: string;
  allowed: readonly string[];
  dependencies: readonly TreeLicensedPackage[];
}

/** Dependencies whose license is not on the allow list (empty when compliant). */
export function treeLicenseViolations(
  file: TreeLicenseFile,
): TreeLicensedPackage[] {
  return file.dependencies.filter((d) => !file.allowed.includes(d.license));
}

/** A CycloneDX 1.5 software bill of materials for a release. */
export function treeSbom(
  file: TreeLicenseFile,
  version: string,
): Record<string, unknown> {
  return {
    bomFormat: 'CycloneDX',
    specVersion: '1.5',
    version: 1,
    metadata: {
      component: {
        type: 'library',
        name: file.project,
        version,
        licenses: [{ license: { id: file.license } }],
      },
    },
    components: file.dependencies.map((d) => ({
      type: 'library',
      name: d.name,
      version: d.version,
      purl: d.purl,
      licenses: [{ license: { id: d.license } }],
    })),
  };
}

const GATING =
  /\b(licen[sc]e[-_ ]?key|licenseKey|isLicensed|trial[-_ ]?expired|activation[-_ ]?code|feature[-_ ]?flag[-_ ]?remote)\b/i;

/** Names of the sources that contain license-key or gating code. */
export function treeFindGating(
  sources: Readonly<Record<string, string>>,
): string[] {
  return Object.entries(sources)
    .filter(([, code]) =>
      GATING.test(
        code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, ''),
      ),
    )
    .map(([name]) => name);
}
