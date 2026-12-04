export type ErrorPolicy = 'report' | 'quarantine' | 'rethrow';

/** Where a plugin failure happened. */
export interface GridErrorSource {
  readonly pluginId: string;
  readonly hook: string;
}

export interface GridPluginError {
  readonly source: GridErrorSource;
  readonly error: unknown;
  /** True when this failure quarantined the plugin. */
  readonly quarantined: boolean;
}

export interface PluginGuardOptions {
  /** Defaults to 'quarantine'. */
  readonly errorPolicy?: ErrorPolicy;
  /** Receives every reported error (rate limited). Errors thrown here are swallowed. */
  readonly onError?: (error: GridPluginError) => void;
  /** Reports allowed per window before further ones are dropped. Defaults to 10. */
  readonly maxReportsPerWindow?: number;
  readonly windowMs?: number;
  readonly now?: () => number;
  /** Runs after each error to verify core invariants. Should throw when violated. */
  readonly checkInvariants?: () => void;
  /** Called after a plugin is quarantined so focus can move to the nearest grid cell. */
  readonly onQuarantine?: (pluginId: string) => void;
}

export interface GuardContext {
  /** Registers something the plugin contributes; it is released if the hook fails. */
  contribute(release: () => void): void;
}

export interface PluginGuard {
  /**
   * Runs a plugin hook inside the error boundary. Returns undefined on failure
   * (or when the plugin is quarantined). Only this plugin's contributions are rolled back.
   */
  run<T>(
    pluginId: string,
    hook: string,
    fn: (context: GuardContext) => T,
  ): T | undefined;
  getQuarantinedPlugins(): readonly string[];
  reenablePlugin(pluginId: string): boolean;
  isQuarantined(pluginId: string): boolean;
  /** Number of errors dropped by rate limiting. */
  getDroppedReports(): number;
}

export function createPluginGuard(
  options: PluginGuardOptions = {},
): PluginGuard {
  const policy = options.errorPolicy ?? 'quarantine';
  const max = options.maxReportsPerWindow ?? 10;
  const windowMs = options.windowMs ?? 1000;
  const now = options.now ?? (() => Date.now());
  const quarantined = new Set<string>();
  let windowStart = -Infinity;
  let reports = 0;
  let dropped = 0;

  const report = (entry: GridPluginError) => {
    const at = now();
    if (at - windowStart >= windowMs) {
      windowStart = at;
      reports = 0;
    }
    if (reports >= max) {
      dropped++;
      return;
    }
    reports++;
    try {
      options.onError?.(entry);
    } catch {
      // An error inside the error listener must not escape the boundary.
    }
  };

  return {
    run(pluginId, hook, fn) {
      if (quarantined.has(pluginId)) return undefined;
      const releases: (() => void)[] = [];
      try {
        return fn({ contribute: (release) => void releases.push(release) });
      } catch (error) {
        for (const release of releases.reverse()) {
          try {
            release();
          } catch {
            // Rollback is best effort; keep releasing the rest.
          }
        }
        const willQuarantine = policy === 'quarantine';
        if (willQuarantine) quarantined.add(pluginId);
        report({
          source: { pluginId, hook },
          error,
          quarantined: willQuarantine,
        });
        try {
          options.checkInvariants?.();
        } catch (invariant) {
          report({
            source: { pluginId: 'core', hook: 'invariants' },
            error: invariant,
            quarantined: false,
          });
        }
        if (willQuarantine) {
          try {
            options.onQuarantine?.(pluginId);
          } catch {
            // ignore
          }
        }
        if (policy === 'rethrow') throw error;
        return undefined;
      }
    },
    getQuarantinedPlugins: () => [...quarantined],
    reenablePlugin: (id) => quarantined.delete(id),
    isQuarantined: (id) => quarantined.has(id),
    getDroppedReports: () => dropped,
  };
}
