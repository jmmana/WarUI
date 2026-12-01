/**
 * Versioned layout schema (DOCK-A01-F14, issue #288).
 *
 * Framework-free and DOM-free. Every snapshot carries a `schemaVersion` (the
 * library format) and may carry an `appVersion` (the application's own
 * content version).
 *
 * Comparison rules:
 * - `schemaVersion` is a positive integer. A snapshot without one is a
 *   legacy snapshot and is treated as version 1.
 * - `appVersion` is opaque to the library: a finite number or a non-empty
 *   string. Two numbers compare numerically; two strings compare with a
 *   numeric-aware comparison ("10.0.0" is newer than "9.0.0"). A number and a
 *   string are not comparable.
 *
 * Status values:
 * - `compatible`: can be applied directly;
 * - `needs-migration`: older, unversioned or not comparable with the
 *   configured appVersion; a migration step is needed (see F17);
 * - `unsupported`: invalid, or newer than this library/application.
 */
import type { DockLayout } from './layout.js';

/** Current snapshot format version. */
export const SCHEMA_VERSION: number = 1;

export type AppVersion = number | string;
export type VersionStatus = 'compatible' | 'needs-migration' | 'unsupported';

export interface VersionInfo {
  /** Effective schema version (1 for legacy), or null when invalid. */
  schemaVersion: number | null;
  appVersion: AppVersion | undefined;
  status: VersionStatus;
  /** True when the snapshot has no schemaVersion field. */
  legacy: boolean;
  /** Machine-readable warning codes. */
  warnings: string[];
  /** Human-readable explanation when status is not a plain "compatible". */
  reason: string | undefined;
}

export interface VersionOptions {
  /** The application's current content version. */
  appVersion?: AppVersion | undefined;
  /** Reject snapshots with a newer schemaVersion. Default: true. */
  rejectFutureVersions?: boolean | undefined;
}

export function isSchemaVersion(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1;
}

function isAppVersion(value: unknown): value is AppVersion {
  return (
    (typeof value === 'number' && Number.isFinite(value)) ||
    (typeof value === 'string' && value !== '')
  );
}

/** Returns -1, 0 or 1, or undefined when the values are not comparable. */
export function compareAppVersions(
  a: AppVersion,
  b: AppVersion,
): -1 | 0 | 1 | undefined {
  if (typeof a === 'number' && typeof b === 'number') {
    return a < b ? -1 : a > b ? 1 : 0;
  }
  if (typeof a === 'string' && typeof b === 'string') {
    const result = a.localeCompare(b, 'en', { numeric: true });
    return result < 0 ? -1 : result > 0 ? 1 : 0;
  }
  return undefined;
}

/**
 * Returns a copy of the layout stamped with the current SCHEMA_VERSION and,
 * when set, the appVersion. A stale appVersion in the input is removed when
 * the option is not set.
 */
export function stampVersion(
  layout: DockLayout,
  options: { appVersion?: AppVersion | undefined } = {},
): DockLayout {
  const out: Record<string, unknown> = {
    ...layout,
    schemaVersion: SCHEMA_VERSION,
  };
  delete out.appVersion;
  if (options.appVersion !== undefined) out.appVersion = options.appVersion;
  return out as DockLayout;
}

/** Classifies a snapshot without loading or modifying it. Never throws. */
export function getVersionInfo(
  snapshot: unknown,
  options: VersionOptions = {},
): VersionInfo {
  const warnings: string[] = [];
  const make = (
    schemaVersion: number | null,
    appVersion: AppVersion | undefined,
    legacy: boolean,
    status: VersionStatus,
    reason?: string,
  ): VersionInfo => ({ schemaVersion, appVersion, status, legacy, warnings, reason });

  if (
    typeof snapshot !== 'object' ||
    snapshot === null ||
    Array.isArray(snapshot)
  ) {
    return make(null, undefined, false, 'unsupported', 'The snapshot is not an object.');
  }
  const record = snapshot as Record<string, unknown>;
  const rawApp = record.appVersion;
  const appVersion = isAppVersion(rawApp) ? rawApp : undefined;
  if (rawApp !== undefined && appVersion === undefined) {
    warnings.push('invalid-app-version');
  }

  const legacy = record.schemaVersion === undefined;
  const schemaVersion = legacy ? 1 : record.schemaVersion;
  if (!isSchemaVersion(schemaVersion)) {
    return make(null, appVersion, false, 'unsupported', 'schemaVersion must be a positive integer.');
  }
  if (schemaVersion > SCHEMA_VERSION) {
    if (options.rejectFutureVersions ?? true) {
      return make(
        schemaVersion,
        appVersion,
        legacy,
        'unsupported',
        `schemaVersion ${schemaVersion} is newer than the supported version ${SCHEMA_VERSION}.`,
      );
    }
    warnings.push('future-schema-version');
  }

  let status: VersionStatus = 'compatible';
  let reason: string | undefined;
  if (schemaVersion < SCHEMA_VERSION) {
    status = 'needs-migration';
    reason = `schemaVersion ${schemaVersion} is older than ${SCHEMA_VERSION}.`;
  }

  if (options.appVersion === undefined) {
    if (appVersion !== undefined) warnings.push('app-version-unconfigured');
  } else if (appVersion === undefined) {
    status = 'needs-migration';
    reason ??= 'The snapshot has no appVersion.';
  } else {
    const order = compareAppVersions(appVersion, options.appVersion);
    if (order === undefined) {
      status = 'needs-migration';
      reason ??= `appVersion ${String(appVersion)} cannot be compared with ${String(options.appVersion)}.`;
    } else if (order < 0) {
      status = 'needs-migration';
      reason ??= `appVersion ${String(appVersion)} is older than ${String(options.appVersion)}.`;
    } else if (order > 0) {
      return make(
        schemaVersion,
        appVersion,
        legacy,
        'unsupported',
        `appVersion ${String(appVersion)} is newer than ${String(options.appVersion)}.`,
      );
    }
  }
  return make(schemaVersion, appVersion, legacy, status, reason);
}