import { createBugReport, getConfigDiagnostics, pivotEventNames, pivotLicenseInfo, getPivotTableText } from './pivot-dev.js';
import type { WarPivotGridDiagnostic, WarPivotGridLicenseInfo } from './pivot-dev.js';
import type { WarPivotGridMemberFilter } from './pivot-engine.js';
import type { PivotGridHost } from './pivot-grid-host.js';
import type { WarPivotGridPreserveState } from './pivot-grid-render-types.js';
import type { WarPivotGrid } from './war-pivot-grid.js';

/** Executes startEventLog for WarPivotGrid. */
export function handleStartEventLog(host: PivotGridHost): number {
  host.eventLogStop?.();
  host.eventLog = [];
  const handlers = pivotEventNames.map((n) => {
    const fn = (e: Event) =>
      host.eventLog.push({
        name: e.type,
        detail: (e as CustomEvent).detail as unknown,
        at: host.deterministic ? host.eventLog.length : Date.now(),
      });
    host.addEventListener(`war-${n}`, fn);
    return [`war-${n}`, fn] as const;
  });
  host.eventLogStop = () => {
    for (const [n, fn] of handlers) host.removeEventListener(n, fn);
  };
  return handlers.length;
}

/** Executes getEventLog for WarPivotGrid. */
export function getEventLog(host: PivotGridHost): readonly { name: string; detail: unknown; at: number }[] {
  return host.eventLog;
}

/** Executes stopEventLog for WarPivotGrid. */
export function handleStopEventLog(host: PivotGridHost): void {
  host.eventLogStop?.();
  host.eventLogStop = undefined;
}

/** Executes getHandle for WarPivotGrid. */
export function getHandle(host: PivotGridHost) {
  return {
    element: host as unknown as WarPivotGrid,
    getResult: () => host.getResult(),
    getState: () => host.getStatePayload(),
    getLayout: () => host.getLayout(),
    setTheme: (n: string) => host.setTheme(n),
    setLocale: (l: string | undefined) => host.setLocale(l),
    refresh: () => host.requestUpdate(),
    snapshot: () => host.toSnapshot(),
  };
}

/** Executes toSnapshot for WarPivotGrid. */
export function formatToSnapshot(host: PivotGridHost): string {
  return getPivotTableText(host)
    .map((r) => r.join(' | '))
    .join('\n');
}

/** Executes toStaticHtml for WarPivotGrid. */
export function formatToStaticHtml(host: PivotGridHost): string {
  const t = host.shadowRoot?.querySelector('table');
  if (!t) return '';
  const c = t.cloneNode(true) as HTMLElement;
  for (const el of [c, ...c.querySelectorAll<HTMLElement>('*')])
    for (const a of [...el.attributes])
      if (
        a.name.startsWith('on') ||
        a.name.startsWith('data-') ||
        a.name === 'class'
      )
        el.removeAttribute(a.name);
  return c.outerHTML;
}

/** Executes getApiReference for WarPivotGrid. */
export function getApiReference(host: PivotGridHost): { properties: string[]; methods: string[]; events: string[]; } {
  const ctor = host.constructor as typeof WarPivotGrid & {
    properties?: Record<string, unknown>;
  };
  const methods = new Set<string>();
  for (
    let proto = Object.getPrototypeOf(host) as object | null;
    proto && proto !== HTMLElement.prototype;
    proto = Object.getPrototypeOf(proto) as object | null
  )
    for (const n of Object.getOwnPropertyNames(proto)) {
      const d = Object.getOwnPropertyDescriptor(proto, n);
      if (
        typeof d?.value === 'function' &&
        n !== 'constructor' &&
        !n.startsWith('_') &&
        !/^(render|update|connected|disconnected|first|will|should|perform|request|attribute|adopted|createRender|scheduleUpdate|getUpdateComplete)/.test(
          n,
        )
      )
        methods.add(n);
    }
  return {
    properties: Object.keys(ctor.properties ?? {}).sort(),
    methods: [...methods].sort(),
    events: (host.constructor as unknown as typeof WarPivotGrid).getEventCatalogue(),
  };
}

/** Executes callApi for WarPivotGrid. */
export function handleCallApi(host: PivotGridHost, name: string, ...args: unknown[]): unknown {
  if (!host.getApiReference().methods.includes(name))
    throw new Error(`"${name}" is not a public method`);
  return (host as unknown as Record<string, (...a: unknown[]) => unknown>)[
    name
  ]!(...args);
}

/** Executes diagnose for WarPivotGrid. */
export function handleDiagnose(host: PivotGridHost): WarPivotGridDiagnostic[] {
  return getConfigDiagnostics({
    rows: host.rows,
    columns: host.columns,
    values: host.values,
    data: host.getDataSource(),
  });
}

/** Executes exportBugReport for WarPivotGrid. */
export function formatExportBugReport(host: PivotGridHost, options: { redact?: boolean; sample?: number } = {}) {
  return createBugReport({
    props: {
      rows: host.rows,
      columns: host.columns,
      values: host.values,
      locale: host.locale,
      theme: host.theme,
    },
    data: host.getDataSource(),
    ...options,
    environment: {
      userAgent: typeof navigator === 'undefined' ? '' : navigator.userAgent,
      theme: host.getEffectiveTheme(),
    },
  });
}

/** Executes getLicenseInfo for WarPivotGrid. */
export function getLicenseInfo(): WarPivotGridLicenseInfo {
  return pivotLicenseInfo;
}

/** Executes verifyNoTelemetry for WarPivotGrid. */
export async function handleVerifyNoTelemetry(host: PivotGridHost): Promise<{ requests: number }> {
  let n = 0;
  const g = globalThis as unknown as Record<string, unknown>;
  const orig = g['fetch'];
  g['fetch'] = (...a: unknown[]) => {
    n += 1;
    return (orig as (...x: unknown[]) => unknown)(...a);
  };
  const beacon = navigator.sendBeacon.bind(navigator);
  navigator.sendBeacon = () => {
    n += 1;
    return false;
  };
  try {
    host.requestUpdate();
    await host.updateComplete;
  } finally {
    g['fetch'] = orig;
    navigator.sendBeacon = beacon;
  }
  return { requests: n };
}

export interface Snapshot {
  o: WarPivotGridPreserveState;
  rows: Map<string, boolean>;
  columns: Map<string, boolean>;
  filters: Record<string, WarPivotGridMemberFilter>;
  scrollTop: number;
  anchor: string | undefined;
}
