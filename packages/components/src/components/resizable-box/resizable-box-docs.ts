/* Documentation, audit and code-generation helpers for WarResizableBox (planned RESI-A08/A09 features). */

// RESI-A08-F06: server markup reserves the final size so hydration cannot shift layout.
export interface WarResizableBoxSsrInput {
  width?: number;
  height?: number;
  minWidth?: number;
  minHeight?: number;
}
export function warResizableBoxServerSize(input: WarResizableBoxSsrInput): {
  width: number;
  height: number;
} {
  const clamp = (v: number | undefined, min: number | undefined): number =>
    Math.max(min ?? 0, v ?? 0);
  return {
    width: clamp(input.width, input.minWidth),
    height: clamp(input.height, input.minHeight),
  };
}
/** Layout shift score for one box moving between two rects (impact x distance fraction, viewport-normalised). */
export function warResizableBoxLayoutShift(
  before: { x: number; y: number; width: number; height: number },
  after: { x: number; y: number; width: number; height: number },
  viewport: { width: number; height: number },
): number {
  const moved =
    before.x !== after.x ||
    before.y !== after.y ||
    before.width !== after.width ||
    before.height !== after.height;
  if (!moved) return 0;
  const left = Math.min(before.x, after.x),
    top = Math.min(before.y, after.y);
  const right = Math.max(before.x + before.width, after.x + after.width),
    bottom = Math.max(before.y + before.height, after.y + after.height);
  const impact = Math.min(
    1,
    ((right - left) * (bottom - top)) / (viewport.width * viewport.height),
  );
  const distance = Math.max(
    Math.abs(after.x - before.x),
    Math.abs(after.y - before.y),
    Math.abs(after.width - before.width),
    Math.abs(after.height - before.height),
  );
  return (
    Math.round(
      impact *
        Math.min(1, distance / Math.max(viewport.width, viewport.height)) *
        10000,
    ) / 10000
  );
}

// RESI-A08-F09: searchable view over a Custom Elements Manifest declaration.
export interface WarResizableBoxManifestMember {
  kind: string;
  name: string;
  type?: { text: string };
  description?: string;
}
export interface WarResizableBoxManifest {
  modules: {
    declarations?: {
      tagName?: string;
      members?: WarResizableBoxManifestMember[];
      events?: {
        name: string;
        type?: { text: string };
        description?: string;
      }[];
      cssParts?: { name: string; description?: string }[];
      cssProperties?: { name: string; description?: string }[];
    }[];
  }[];
}
export interface WarResizableBoxApiSymbol {
  group: 'Props' | 'Methods' | 'Events' | 'CSS Parts' | 'CSS Tokens';
  name: string;
  signature: string;
  description: string;
}
export function warResizableBoxApiSymbols(
  manifest: WarResizableBoxManifest,
  query = '',
  tag = 'war-resizable-box',
): WarResizableBoxApiSymbol[] {
  const decl = manifest.modules
    .flatMap((m) => m.declarations ?? [])
    .find((d) => d.tagName === tag);
  if (!decl) return [];
  const out: WarResizableBoxApiSymbol[] = [
    ...(decl.members ?? [])
      .filter((m) => m.kind === 'field' || m.kind === 'method')
      .map((m): WarResizableBoxApiSymbol => ({
        group: m.kind === 'method' ? 'Methods' : 'Props',
        name: m.name,
        signature: m.type?.text ?? '',
        description: m.description ?? '',
      })),
    ...(decl.events ?? []).map((e): WarResizableBoxApiSymbol => ({
      group: 'Events',
      name: e.name,
      signature: e.type?.text ?? 'CustomEvent',
      description: e.description ?? '',
    })),
    ...(decl.cssParts ?? []).map((p): WarResizableBoxApiSymbol => ({
      group: 'CSS Parts',
      name: p.name,
      signature: 'part',
      description: p.description ?? '',
    })),
    ...(decl.cssProperties ?? []).map((p): WarResizableBoxApiSymbol => ({
      group: 'CSS Tokens',
      name: p.name,
      signature: 'custom property',
      description: p.description ?? '',
    })),
  ];
  const q = query.trim().toLowerCase();
  return q
    ? out.filter((s) =>
        `${s.group} ${s.name} ${s.description}`.toLowerCase().includes(q),
      )
    : out;
}

// RESI-A08-F10 / RESI-A09-F08: dependency audit from a package manifest.
export function warResizableBoxDependencyAudit(pkg: {
  dependencies?: Record<string, string>;
  license?: string;
  sideEffects?: unknown;
}): {
  runtime: string[];
  thirdParty: string[];
  license: string;
  treeShakeable: boolean;
} {
  const runtime = Object.keys(pkg.dependencies ?? {});
  return {
    runtime,
    thirdParty: runtime.filter((n) => !n.startsWith('@warlockcode/')),
    license: pkg.license ?? 'unknown',
    treeShakeable: pkg.sideEffects === false || Array.isArray(pkg.sideEffects),
  };
}
/** Counts outbound requests made by `action` through fetch, XHR, WebSocket and sendBeacon. */
export async function warResizableBoxNetworkAudit(
  scope: {
    fetch?: unknown;
    XMLHttpRequest?: unknown;
    WebSocket?: unknown;
    navigator?: { sendBeacon?: unknown };
  },
  action: () => unknown,
): Promise<{ requests: number; channels: string[] }> {
  const channels: string[] = [];
  const restore: (() => void)[] = [];
  const spy = (
    obj: Record<string, unknown>,
    key: string,
    label: string,
  ): void => {
    const original = obj[key];
    if (typeof original !== 'function') return;
    obj[key] = function (this: unknown, ...args: unknown[]): unknown {
      channels.push(label);
      return (original as (...a: unknown[]) => unknown).apply(this, args);
    };
    restore.push(() => {
      obj[key] = original;
    });
  };
  spy(scope, 'fetch', 'fetch');
  spy(scope, 'XMLHttpRequest', 'xhr');
  spy(scope, 'WebSocket', 'websocket');
  if (scope.navigator) spy(scope.navigator, 'sendBeacon', 'beacon');
  try {
    await action();
  } finally {
    for (const r of restore) r();
  }
  return { requests: channels.length, channels };
}

// RESI-A09-F09: five-framework code generator omitting defaults.
export type WarResizableBoxFramework =
  'html' | 'react' | 'angular' | 'vue' | 'blazor';
export const warResizableBoxPlaygroundDefaults: Readonly<
  Record<string, string | number | boolean>
> = {
  variant: 'bordered',
  handleStyle: 'line',
  handles: 'se',
  axis: 'both',
  minWidth: 0,
  maxWidth: 0,
};
export function warResizableBoxGenerateCode(
  props: Readonly<Record<string, string | number | boolean>>,
  framework: WarResizableBoxFramework,
): string {
  const set = Object.entries(props).filter(
    ([k, v]) => warResizableBoxPlaygroundDefaults[k] !== v,
  );
  const kebab = (k: string): string =>
    k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
  const pascal = (k: string): string => k[0]!.toUpperCase() + k.slice(1);
  const attr = (
    k: string,
    v: string | number | boolean,
    style: 'html' | 'react' | 'angular' | 'vue' | 'blazor',
  ): string => {
    if (style === 'html')
      return v === true ? kebab(k) : `${kebab(k)}="${String(v)}"`;
    if (style === 'react')
      return typeof v === 'string' ? `${k}="${v}"` : `${k}={${String(v)}}`;
    if (style === 'angular')
      return typeof v === 'string' ? `${k}="${v}"` : `[${k}]="${String(v)}"`;
    if (style === 'vue')
      return typeof v === 'string'
        ? `${k}="${v}"`
        : `:${kebab(k)}="${String(v)}"`;
    return typeof v === 'string'
      ? `${pascal(k)}="${v}"`
      : `${pascal(k)}="@${String(v)}"`;
  };
  const tag = {
    html: 'war-resizable-box',
    react: 'WarResizableBox',
    angular: 'war-resizable-box-angular',
    vue: 'WarResizableBox',
    blazor: 'WarResizableBox',
  }[framework];
  const attrs = set.map(([k, v]) => ` ${attr(k, v, framework)}`).join('');
  return `<${tag}${attrs}>Content</${tag}>`;
}
