import { type MultiSelectSnapshot } from './ms-api.js';
import { type MultiSelectAuditFinding } from './ms-safety.js';
import { type MultiSelectSelfCheckItem, type MultiSelectTransitionTable } from './ms-quality.js';
import type { MultiSelectFramework, MultiSelectWarning } from './ms-docs.js';
import { getMultiSelectHost } from './multi-select-host.js';
import { api, getState, setState } from './multi-select-diagnostics.js';
import { parity, resources } from './multi-select-diagnostics.js';
import { applyConfig, auditConfig, exportTransitionTable, stateCatalog, applyCatalogState, selfCheck } from './multi-select-diagnostics.js';
import { snippet, apiReference, diagnoseConfig, convertConfig, deprecationsIn } from './multi-select-diagnostics.js';
import { MultiSelectBaseDataSource } from './multi-select-base-data-source.js';

export class MultiSelectBaseDiagnostics extends MultiSelectBaseDataSource {
  /** Discovery handle: version, readiness and the public method names (A20-F01). */
  get api(): {
    version: string;
    isReady: () => boolean;
    methods: readonly string[];
  } { return api(getMultiSelectHost(this)); }

  /** Serializable snapshot, optionally narrowed by include or exclude (A20-F17). */
  getState(options: { include?: readonly string[]; exclude?: readonly string[] } = {},): MultiSelectSnapshot { return getState(getMultiSelectHost(this), options); }

  /** Applies a snapshot, migrating older versions and dropping values the options lack (A20-F18). */
  setState(snapshot: MultiSelectSnapshot, options: { restoreOpen?: boolean; restoreScroll?: boolean } = {},): MultiSelectSnapshot { return setState(getMultiSelectHost(this), snapshot, options); }

  /** Parity matrix rows for option and event names (A21-F22). */
  parity(options: readonly string[], events: readonly string[]) { return parity(getMultiSelectHost(this), options, events); }

  /** Live resources the field holds, for leak checks (A22-F17). */
  resources(): { requests: number; timers: number; listeners: number } { return resources(getMultiSelectHost(this)); }

  /** Merges a config object without ever writing a hostile key (A24-F12). */
  applyConfig(config: unknown): string[] { return applyConfig(getMultiSelectHost(this), config); }

  /** Lists risky settings in the current configuration (A24-F26). */
  auditConfig(): MultiSelectAuditFinding[] { return auditConfig(getMultiSelectHost(this)); }

  /** State and event table of the field for the enabled features (A25-F04). */
  exportTransitionTable(): MultiSelectTransitionTable { return exportTransitionTable(getMultiSelectHost(this)); }

  /** Visual states the gallery covers (A25-F14). */
  stateCatalog(): readonly string[] { return stateCatalog(getMultiSelectHost(this)); }

  /** Puts the field into one catalog state (A25-F14). */
  applyCatalogState(name: string): boolean { return applyCatalogState(getMultiSelectHost(this), name); }

  /** Runtime features this browser provides (A25-F17). */
  selfCheck(): MultiSelectSelfCheckItem[] { return selfCheck(getMultiSelectHost(this)); }

  /** Source of the current configuration in a framework tab (A26-F02). */
  snippet(framework: MultiSelectFramework, config: Readonly<Record<string, unknown>> = {},): string { return snippet(getMultiSelectHost(this), framework, config); }

  /** Public property names, for the generated API reference (A26-F06). */
  apiReference(): { props: string[]; methods: readonly string[] } { return apiReference(getMultiSelectHost(this)); }

  /** Development warnings for this configuration (A26-F12). */
  diagnoseConfig(controlled = false, hasDefault = false): MultiSelectWarning[] { return diagnoseConfig(getMultiSelectHost(this), controlled, hasDefault); }

  /** Maps a third-party select config onto this component (A26-F20). */
  convertConfig(config: Readonly<Record<string, unknown>>) { return convertConfig(getMultiSelectHost(this), config); }

  /** Deprecated names a config still uses (A26-F25). */
  deprecationsIn(config: Readonly<Record<string, unknown>>) { return deprecationsIn(getMultiSelectHost(this), config); }
}
