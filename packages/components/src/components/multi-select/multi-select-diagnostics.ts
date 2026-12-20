import type { MultiSelectSnapshot } from './ms-api.js';
import type { MultiSelectFramework, MultiSelectWarning } from './ms-docs.js';
import type { MultiSelectSelfCheckItem, MultiSelectTransitionTable } from './ms-quality.js';
import type { MultiSelectAuditFinding } from './ms-safety.js';
import type { MultiSelectHost } from './multi-select-host.js';
import type { WarMultiSelect } from './war-multi-select.js';
import { multiSelectMigrate, multiSelectPickState } from './ms-api.js';
import { multiSelectConvertConfig, multiSelectDeprecationsIn, multiSelectDescribeProps, multiSelectDevWarnings, multiSelectSnippet } from './ms-docs.js';
import { multiSelectParityMatrix } from './ms-factory.js';
import { MULTI_SELECT_STATE_CATALOG, multiSelectSelfCheck, multiSelectTransitionTable } from './ms-quality.js';
import { multiSelectAuditConfig, multiSelectOwnConfig, multiSelectSafeAssign } from './ms-safety.js';

/** Executes parity for WarMultiSelect. */
export function parity(host: MultiSelectHost, options: readonly string[], events: readonly string[]) {
  return multiSelectParityMatrix(options, events);
}

/** Executes resources for WarMultiSelect. */
export function resources(host: MultiSelectHost): { requests: number; timers: number; listeners: number } {
  return {
    requests: host.pendingControllers.size + (host.searchAbort ? 1 : 0),
    timers: (host.searchTimer ? 1 : 0) + (host.coalesced ? 1 : 0),
    listeners: host.destroyed ? 0 : 1,
  };
}

/** Executes snippet for WarMultiSelect. */
export function snippet(host: MultiSelectHost, framework: MultiSelectFramework, config: Readonly<Record<string, unknown>> = {},): string {
  return multiSelectSnippet(
    framework,
    { placeholder: host.placeholder, ...config },
    host.results.map((o) => o.label),
  );
}

/** Executes apiReference for WarMultiSelect. */
export function apiReference(host: MultiSelectHost): { props: string[]; methods: readonly string[] } {
  return {
    props: multiSelectDescribeProps(
      host.constructor as { properties?: Record<string, unknown> },
    ),
    methods: host.api.methods,
  };
}

/** Executes diagnoseConfig for WarMultiSelect. */
export function diagnoseConfig(host: MultiSelectHost, controlled = false, hasDefault = false): MultiSelectWarning[] {
  return multiSelectDevWarnings({
    options: host.results.map((o) => o.item),
    keyOf: (o) =>
      (o as { id?: unknown; value?: unknown })?.id ??
      (o as { value?: unknown })?.value ??
      o,
    hasAccessibleName: host.label !== '' || !!host.getAttribute('aria-label'),
    controlled,
    hasDefault,
  });
}

/** Executes convertConfig for WarMultiSelect. */
export function convertConfig(host: MultiSelectHost, config: Readonly<Record<string, unknown>>) {
  return multiSelectConvertConfig(config);
}

/** Executes deprecationsIn for WarMultiSelect. */
export function deprecationsIn(host: MultiSelectHost, config: Readonly<Record<string, unknown>>) {
  return multiSelectDeprecationsIn(config);
}

/** Computes api for WarMultiSelect. */
export function api(host: MultiSelectHost): { version: string; isReady: () => boolean; methods: readonly string[]; } {
  return {
    version: '1',
    isReady: () => host.readyFired,
    methods: [
      'show',
      'hide',
      'clear',
      'selectRange',
      'scrollToOption',
      'setSearchQuery',
      'getSearchQuery',
      'moveActive',
      'setActiveOption',
      'getActiveOption',
      'refresh',
      'getState',
      'setState',
      'batch',
      'subscribe',
      'destroy',
    ],
  };
}

/** Executes getState for WarMultiSelect. */
export function getState(host: MultiSelectHost, options: { include?: readonly string[]; exclude?: readonly string[] } = {},): MultiSelectSnapshot {
  return multiSelectPickState(
    {
      schemaVersion: (host.constructor as unknown as typeof WarMultiSelect).schemaVersion,
      value: [...host.model.values],
      query: host.query,
      open: host.open,
      scroll: host.listScroll,
    },
    options.include,
    options.exclude,
  );
}

/** Executes setState for WarMultiSelect. */
export function setState(host: MultiSelectHost, snapshot: MultiSelectSnapshot, options: { restoreOpen?: boolean; restoreScroll?: boolean } = {},): MultiSelectSnapshot {
  const snap = multiSelectMigrate(
    snapshot,
    (host.constructor as unknown as typeof WarMultiSelect).schemaVersion,
    host.migrate,
  );
  if (snap.value) {
    const known = snap.value.filter((v) => host.optionModel.find(v));
    host.model.setValue(known, { force: true, reason: 'api' });
  }
  if (snap.query !== undefined) host.setFilter(snap.query);
  if (options.restoreOpen && snap.open) host.show();
  if (options.restoreScroll && snap.scroll !== undefined)
    host.listScroll = snap.scroll;
  host.emit('restore', { snapshot: snap });
  return snap;
}

/** Executes applyConfig for WarMultiSelect. */
export function applyConfig(host: MultiSelectHost, config: unknown): string[] {
  const { dropped } = multiSelectSafeAssign(
    host as unknown as Record<string, unknown>,
    multiSelectOwnConfig(config),
  );
  if (dropped.length)
    host.emit('security-warning', { code: 'HOSTILE_KEYS', keys: dropped });
  return dropped;
}

/** Executes auditConfig for WarMultiSelect. */
export function auditConfig(host: MultiSelectHost): MultiSelectAuditFinding[] {
  const findings = multiSelectAuditConfig({
    renderMode: host.renderMode,
    hasSanitizer: host.sanitizer !== undefined,
    hasTrustedTypes: false,
    maxSearchLength: host.maxSearchLength,
    maxOptions: host.maxOptions,
    remote: host.dataSource !== undefined,
    requestTimeoutMs: host.requestTimeoutMs,
  });
  if (host.diagnostics)
    for (const f of findings) host.emit('security-warning', f);
  return findings;
}

/** Executes exportTransitionTable for WarMultiSelect. */
export function exportTransitionTable(host: MultiSelectHost): MultiSelectTransitionTable {
  return multiSelectTransitionTable({
    searchable: host.filterable,
    maxSelected: host.maxSelected !== undefined,
    creatable: host.allowCreate,
  });
}

/** Executes stateCatalog for WarMultiSelect. */
export function stateCatalog(host: MultiSelectHost): readonly string[] {
  return MULTI_SELECT_STATE_CATALOG;
}

/** Executes applyCatalogState for WarMultiSelect. */
export function applyCatalogState(host: MultiSelectHost, name: string): boolean {
  host.disabled = name === 'disabled';
  host.readonly = name === 'readonly';
  host.maxSelected =
    name === 'max-reached' ? host.model.values.length || 1 : undefined;
  if (name === 'empty') host.value = [];
  if (name === 'open') host.show();
  return MULTI_SELECT_STATE_CATALOG.includes(name);
}

/** Executes selfCheck for WarMultiSelect. */
export function selfCheck(host: MultiSelectHost): MultiSelectSelfCheckItem[] {
  return multiSelectSelfCheck();
}
