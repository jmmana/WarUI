import type {
  ReconcileEvent,
  ReconcileObserver,
  ReconcileStats,
} from './indexer.js';

export type TreeDiagnosticCode =
  | 'unstable-keys'
  | 'duplicate-keys'
  | 'invalid-keys'
  | 'orphan-rows';

export interface TreeDiagnostic {
  readonly code: TreeDiagnosticCode;
  readonly message: string;
  readonly suggestion: string;
}

/** Share of new rows with an unknown key at which keys are suspected to be unstable. */
export const UNSTABLE_KEY_REPLACED_RATIO = 0.9;

/** Share of replaced rows whose content matches a removed row, so the data did not really change. */
export const UNSTABLE_KEY_SIMILARITY = 0.8;

export interface TreeDiagnosticsOptions<T> {
  /**
   * Content signature used to tell a genuine full replacement from unstable keys. It must not
   * include the key itself. Default `JSON.stringify(item)`.
   */
  fingerprint?: (item: T) => string;
}

function defaultFingerprint(item: unknown): string {
  try {
    return JSON.stringify(item) ?? String(item);
  } catch {
    return String(item);
  }
}

/**
 * Opt-in development diagnostics for a `TreeIndexer`. It only inspects data in memory: it makes no
 * network calls and sends no telemetry. Create it behind a flag, for example
 * `diagnostics: devDiagnostics ? new TreeDiagnostics() : undefined`, so a bundler can drop it when
 * the flag is statically false.
 */
export class TreeDiagnostics<T = unknown> implements ReconcileObserver<T> {
  private found: readonly TreeDiagnostic[] = [];
  private last: ReconcileStats | undefined;
  private readonly fingerprint: (item: T) => string;

  constructor(options: TreeDiagnosticsOptions<T> = {}) {
    this.fingerprint = options.fingerprint ?? defaultFingerprint;
  }

  /** Diagnostics of the latest update. A corrected configuration clears them. */
  getDiagnostics(): readonly TreeDiagnostic[] {
    return this.found;
  }

  /** Statistics of the latest update. */
  get reconcileStats(): ReconcileStats | undefined {
    return this.last;
  }

  clear(): void {
    this.found = [];
    this.last = undefined;
  }

  record(event: ReconcileEvent<T>): void {
    const { stats, previous } = event;
    this.last = stats;
    const found: TreeDiagnostic[] = [];
    if (stats.invalid > 0)
      found.push({
        code: 'invalid-keys',
        message: `${stats.invalid} row(s) skipped: the key accessor returned no key`,
        suggestion: 'Return a non-empty string or number from the key accessor.',
      });
    if (stats.duplicates > 0)
      found.push({
        code: 'duplicate-keys',
        message: `${stats.duplicates} row(s) skipped: duplicate keys (the first row wins)`,
        suggestion: 'Make the key accessor return a unique value per row.',
      });
    if (stats.orphans > 0)
      found.push({
        code: 'orphan-rows',
        message: `${stats.orphans} row(s) point to a missing parent and were attached to the root`,
        suggestion: 'Check that the parent accessor returns keys that exist in the data.',
      });
    if (
      previous &&
      previous.entries.size > 0 &&
      stats.total > 0 &&
      stats.added / stats.total >= UNSTABLE_KEY_REPLACED_RATIO &&
      this.similar(event)
    ) {
      const percent = Math.round((stats.added / stats.total) * 100);
      found.push({
        code: 'unstable-keys',
        message: `keys unstable: ${percent}% of nodes replaced on reload`,
        suggestion:
          'Derive the key from a stable field such as a database id instead of generating it in the accessor; expansion and selection are lost when keys change.',
      });
    }
    this.found = found;
  }

  /** Whether most replaced rows have the same content as a removed row. */
  private similar(event: ReconcileEvent<T>): boolean {
    const { previous, next } = event;
    if (!previous) return false;
    const removed = new Map<string, number>();
    for (const [key, entry] of previous.entries) {
      if (next.entries.has(key)) continue;
      const print = this.fingerprint(entry.item);
      removed.set(print, (removed.get(print) ?? 0) + 1);
    }
    let replaced = 0;
    let matched = 0;
    for (const [key, entry] of next.entries) {
      if (previous.entries.has(key)) continue;
      replaced++;
      const print = this.fingerprint(entry.item);
      const left = removed.get(print) ?? 0;
      if (left > 0) {
        removed.set(print, left - 1);
        matched++;
      }
    }
    return replaced > 0 && matched / replaced >= UNSTABLE_KEY_SIMILARITY;
  }
}