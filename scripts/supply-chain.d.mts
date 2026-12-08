export const DEFAULT_ALLOWED_LICENSES: readonly string[];
export interface Component {
  name: string;
  version: string;
  scope: 'runtime' | 'dev';
  license?: string | undefined;
}
export interface Advisories {
  status: 'ok' | 'unavailable';
  reason?: string;
  items: { id: string; package: string; severity: string; title?: string }[];
}
export function licenseAllowed(
  expression: unknown,
  allowed?: readonly string[],
): boolean;
export function normalizeLicense(pkg: unknown): string | undefined;
export function flattenPnpmTree(
  trees: unknown[],
  scope: 'runtime' | 'dev',
  readManifest?: (path: string) => unknown,
): Component[];
export function mergeComponents(
  runtime: Component[],
  dev: Component[],
): Component[];
export function buildCycloneDx(
  components: Component[],
  root: { name: string; version: string },
  now?: Date,
): {
  bomFormat: string;
  specVersion: string;
  components: { purl: string; scope: string; licenses?: unknown[] }[];
};
export function buildSpdx(
  components: Component[],
  root: { name: string; version: string },
  now?: Date,
): {
  spdxVersion: string;
  packages: { name: string; licenseDeclared: string }[];
  relationships: unknown[];
};
export function evaluateRelease(input: {
  components: Component[];
  advisories: Advisories;
  exceptions?: { id: string; reason: string; expires?: string }[];
  allowedLicenses?: readonly string[];
  requireAudit?: boolean;
  now?: Date;
}): {
  violations: { rule: string; package?: string; message: string }[];
  warnings: { rule: string; package?: string; message: string }[];
};
export function parseAudit(output: string): Advisories;
export function main(argv?: string[], root?: string): number;
