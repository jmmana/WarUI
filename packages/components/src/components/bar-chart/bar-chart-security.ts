/** Version, build info and security report of `war-bar-chart`. */
/** Stamped by the release workflow; the workspace itself is unversioned. */
export const VERSION = '0.0.0';

export const buildInfo = Object.freeze({
  name: '@warlockcode/warui',
  license: 'Apache-2.0',
  /** Runtime dependencies of the chart: none. */
  dependencies: Object.freeze([] as string[]),
  devDependencies: Object.freeze(['lit'] as string[]),
  sbomUrl: 'https://ui.warlockcode.com/sbom/bar-chart.cdx.json',
});

export interface SecurityReport {
  schema: 1;
  library: { name: string; license: string; version: string };
  sanitizer: 'none' | 'custom';
  unsafeOptions: { option: string; severity: 'high' }[];
  /** The chart itself never opens a connection. */
  networkAccess: 'none';
  /** True when a `remote` source is configured; its fetch is the host's. */
  remoteSource: boolean;
  storage: boolean;
  privacyMode: boolean;
  limits: Record<string, number> | null;
}

/** Computes the security report. */
export function computeSecurityReport(
  options: Record<string, unknown>,
  version: string,
): SecurityReport {
  const unsafeOptions = Object.entries(options)
    .filter(
      ([key, value]) => /^(dangerously|unsafe)/i.test(key) && Boolean(value),
    )
    .map(([option]) => ({ option, severity: 'high' as const }));
  return {
    schema: 1,
    library: { name: buildInfo.name, license: buildInfo.license, version },
    sanitizer: typeof options.sanitizer === 'function' ? 'custom' : 'none',
    unsafeOptions,
    networkAccess: 'none',
    remoteSource: Boolean(options.remote),
    storage: Boolean(options.stateOptions),
    privacyMode: Boolean(options.privacyMode),
    limits: (options.limits as Record<string, number> | undefined) ?? null,
  };
}
