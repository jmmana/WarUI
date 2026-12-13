export interface WarGridDocsVersion {
  readonly version: string;
  readonly examples: readonly string[];
}

/** Docs version manifest with example pinning: an example missing in a version falls back to the closest older one. */
export function createGridDocsVersions(
  versions: readonly WarGridDocsVersion[],
) {
  const key = (v: string) =>
    v.split('.').reduce((a, n) => a * 1000 + (Number.parseInt(n, 10) || 0), 0);
  const sorted = [...versions].sort((a, b) => key(b.version) - key(a.version));
  return {
    latest: sorted[0]?.version,
    list: sorted.map((v) => v.version),
    resolveExample(
      example: string,
      version: string,
    ): { version: string; pinned: boolean } | undefined {
      const hit = sorted.find(
        (v) => key(v.version) <= key(version) && v.examples.includes(example),
      );
      return hit
        ? { version: hit.version, pinned: hit.version !== version }
        : undefined;
    },
  };
}
