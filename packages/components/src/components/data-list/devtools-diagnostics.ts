export type WarDataListDeprecationMode = 'once' | 'always' | 'off';


export interface WarDataListDiagnostic {
  code: string;
  message: string;
}


/** Runtime deprecation notices with once, always or off behaviour (F05). */
export function createDeprecationNotifier(
  mode: WarDataListDeprecationMode,
  sink: (diagnostic: WarDataListDiagnostic) => void,
) {
  const seen = new Set<string>();
  return (name: string, replacement: string): boolean => {
    if (mode === 'off') return false;
    if (mode === 'once' && seen.has(name)) return false;
    seen.add(name);
    sink({
      code: 'WDL-D001',
      message: `${name} is deprecated; use ${replacement}.`,
    });
    return true;
  };
}


export interface WarDataListMigrationRule {
  name: string;
  from: string;
  to: string;
}


export const WAR_DATA_LIST_MIGRATIONS: readonly WarDataListMigrationRule[] = [
  { name: 'rename-on-select', from: 'onSelect', to: 'onSelectionChange' },
  { name: 'rename-row-key', from: 'rowKey', to: 'itemKey' },
];


/** Applies rename rules to a config object; returns the result and a report. */
export function migrateConfig(
  config: Record<string, unknown>,
  options: { dryRun?: boolean; transform?: string } = {},
  rules: readonly WarDataListMigrationRule[] = WAR_DATA_LIST_MIGRATIONS,
): {
  config: Record<string, unknown>;
  report: { transform: string; from: string; to: string }[];
} {
  const out = { ...config };
  const report: { transform: string; from: string; to: string }[] = [];
  for (const rule of rules) {
    if (options.transform && options.transform !== rule.name) continue;
    if (!(rule.from in out)) continue;
    report.push({ transform: rule.name, from: rule.from, to: rule.to });
    if (!options.dryRun) {
      out[rule.to] = out[rule.from];
      delete out[rule.from];
    }
  }
  return { config: out, report };
}


export const WAR_DATA_LIST_WARNINGS = {
  'WDL-W001': 'items have duplicate keys',
  'WDL-W002': 'items is not an array',
  'WDL-W003': 'virtualize is on without a fixed height',
  'WDL-W004': 'multiple selection without an accessible label',
} as const;

export type WarDataListWarningCode = keyof typeof WAR_DATA_LIST_WARNINGS;


/** Detects common misuse in a config (F07). */
export function checkDevWarnings(
  config: {
    items?: unknown;
    itemKey?: string;
    virtualize?: boolean;
    height?: string | number;
    selectionMode?: string;
    label?: string;
  },
  enabled: boolean | readonly WarDataListWarningCode[] = true,
): WarDataListWarningCode[] {
  if (enabled === false) return [];
  const found: WarDataListWarningCode[] = [];
  if (config.items !== undefined && !Array.isArray(config.items))
    found.push('WDL-W002');
  else if (Array.isArray(config.items) && config.itemKey) {
    const keys = (config.items as Record<string, unknown>[]).map(
      (item) => item[config.itemKey!],
    );
    if (new Set(keys).size !== keys.length) found.push('WDL-W001');
  }
  if (config.virtualize && config.height === undefined) found.push('WDL-W003');
  if (config.selectionMode === 'multiple' && !config.label)
    found.push('WDL-W004');
  return enabled === true ? found : found.filter((c) => enabled.includes(c));
}


export interface WarDataListDebugOptions {
  showKeys?: boolean;
  showRenderCounts?: boolean;
  showVirtualRange?: boolean;
  showFocus?: boolean;
}


export function debugLines(
  info: {
    keys: readonly PropertyKey[];
    renders: Record<string, number>;
    range?: [number, number];
    focus?: PropertyKey;
  },
  options: boolean | WarDataListDebugOptions,
): string[] {
  if (!options) return [];
  const all = options === true;
  const o = all ? {} : options;
  const lines: string[] = [];
  if (all || o.showKeys)
    lines.push(`keys: ${info.keys.map(String).join(', ')}`);
  if (all || o.showRenderCounts)
    lines.push(`renders: ${JSON.stringify(info.renders)}`);
  if ((all || o.showVirtualRange) && info.range)
    lines.push(`range: ${info.range[0]}-${info.range[1]}`);
  if ((all || o.showFocus) && info.focus !== undefined)
    lines.push(`focus: ${String(info.focus)}`);
  return lines;
}


export interface WarDataListDevtoolsEvent {
  type: string;
  at: number;
  detail?: unknown;
}


/** Event log hook plus versioned state snapshots (F09). */
export function createDevtoolsHook(
  hook?: (event: WarDataListDevtoolsEvent) => void,
  now: () => number = () => Date.now(),
) {
  const log: WarDataListDevtoolsEvent[] = [];
  return {
    log,
    emit(type: string, detail?: unknown) {
      const event = { type, at: now(), detail };
      log.push(event);
      hook?.(event);
    },
    snapshot(state: Record<string, unknown>) {
      return JSON.stringify({ schema: 1, state });
    },
    restore(json: string): Record<string, unknown> | undefined {
      try {
        const parsed = JSON.parse(json) as {
          schema?: number;
          state?: Record<string, unknown>;
        };
        return parsed.schema === 1 ? parsed.state : undefined;
      } catch {
        return undefined;
      }
    },
  };
}
