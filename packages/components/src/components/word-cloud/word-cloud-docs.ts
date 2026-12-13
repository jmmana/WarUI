import {
  placeWords,
  type WordInput,
  type WordPlacement,
} from './word-layout.js';

/* Documentation, SSR, audit and code-generation helpers for WarWordCloud (planned WORD-A07..A09 features). */

// WORD-A08-F06: deterministic server-side SVG; the same seed gives the same markup on server and client.
export interface WarWordCloudSsrOptions {
  width?: number;
  height?: number;
  seed?: number;
  lang?: string;
  label?: string;
}
const escapeXml = (s: string): string =>
  s.replace(
    /[&<>"]/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!,
  );
export function renderWordCloudSSR(
  words: readonly { text: string; value: number }[],
  options: WarWordCloudSsrOptions = {},
): string {
  const width = options.width ?? 480,
    height = options.height ?? 270;
  const inputs: WordInput[] = words.map((w, i) => ({
    key: `w${i}`,
    text: w.text,
    value: w.value,
    cluster: 0,
    upright: true,
    extra: 0,
  }));
  const placed = placeWords(inputs, {
    width,
    height,
    shape: 'rectangle',
    spiral: 'archimedean',
    padding: 2,
    seed: options.seed ?? 1,
    minFontSize: 10,
    maxFontSize: 40,
    fontSizeStep: 1,
    scale: 'sqrt',
    angles: [0],
    rotationProbability: 0,
    lineHeight: 1,
    overflow: 'hide',
    centerX: 0.5,
    centerY: 0.5,
    anchor: '',
    clusters: 1,
    rtl: false,
    measure: (text, size) => text.length * size * 0.6,
  });
  const byKey = new Map(inputs.map((w) => [w.key, w]));
  const texts = placed
    .filter((p) => p.placed)
    .map(
      (p) =>
        `<text x="${p.x.toFixed(2)}" y="${p.y.toFixed(2)}" font-size="${p.size.toFixed(2)}" text-anchor="middle">${escapeXml(byKey.get(p.key)!.text)}</text>`,
    );
  return `<svg xmlns="http://www.w3.org/2000/svg" role="img" lang="${options.lang ?? 'en'}" aria-label="${escapeXml(options.label ?? 'Word cloud')}" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">${texts.join('')}</svg>`;
}

// WORD-A07-F08: ink-accurate box from TextMetrics-like values versus the em box.
export interface WarWordCloudMetrics {
  width: number;
  actualBoundingBoxAscent: number;
  actualBoundingBoxDescent: number;
}
export function warWordCloudInkBox(
  m: WarWordCloudMetrics,
  fontSize: number,
  padding = 0,
  mode: 'ink' | 'em' = 'ink',
): { width: number; height: number } {
  const height =
    mode === 'ink'
      ? m.actualBoundingBoxAscent + m.actualBoundingBoxDescent
      : fontSize;
  return { width: m.width + padding * 2, height: height + padding * 2 };
}

// WORD-A09-F01 / F02: engine selection.
export type WarWordCloudRendererChoice = 'auto' | 'svg' | 'canvas';
export function warWordCloudActiveRenderer(
  renderer: WarWordCloudRendererChoice,
  wordCount: number,
  canvasThreshold = 250,
): 'svg' | 'canvas' {
  return renderer === 'auto'
    ? wordCount > canvasThreshold
      ? 'canvas'
      : 'svg'
    : renderer;
}
export type WarWordCloudWorkerMode = 'auto' | 'always' | 'never';
export function warWordCloudUseWorker(
  mode: WarWordCloudWorkerMode,
  wordCount: number,
  hasWorker: boolean,
  threshold = 500,
): boolean {
  return (
    hasWorker &&
    (mode === 'always' || (mode === 'auto' && wordCount >= threshold))
  );
}
/** Longest gap between frames, in ms, from a list of frame timestamps. */
export function warWordCloudMaxFrameGap(timestamps: readonly number[]): number {
  let max = 0;
  for (let i = 1; i < timestamps.length; i++)
    max = Math.max(max, timestamps[i]! - timestamps[i - 1]!);
  return max;
}

// WORD-A09-F11: geometric overlap invariant.
export function warWordCloudOverlaps(
  items: readonly Pick<
    WordPlacement,
    'key' | 'x' | 'y' | 'width' | 'height' | 'placed'
  >[],
): [string, string][] {
  const placed = items.filter((i) => i.placed);
  const out: [string, string][] = [];
  for (let a = 0; a < placed.length; a++)
    for (let b = a + 1; b < placed.length; b++) {
      const p = placed[a]!,
        q = placed[b]!;
      if (
        Math.abs(p.x - q.x) < (p.width + q.width) / 2 &&
        Math.abs(p.y - q.y) < (p.height + q.height) / 2
      )
        out.push([p.key, q.key]);
    }
  return out;
}

// WORD-A08-F09 / F10 / F12 / A09-F12 helpers.
export interface WarWordCloudManifest {
  modules: {
    declarations?: {
      tagName?: string;
      members?: {
        kind: string;
        name: string;
        type?: { text: string };
        description?: string;
      }[];
      events?: { name: string; description?: string }[];
      cssParts?: { name: string; description?: string }[];
      cssProperties?: { name: string; description?: string }[];
    }[];
  }[];
}
export function warWordCloudApiSymbols(
  manifest: WarWordCloudManifest,
  query = '',
  tag = 'war-word-cloud',
): { group: string; name: string; signature: string }[] {
  const d = manifest.modules
    .flatMap((m) => m.declarations ?? [])
    .find((x) => x.tagName === tag);
  if (!d) return [];
  const all = [
    ...(d.members ?? [])
      .filter((m) => m.kind === 'field' || m.kind === 'method')
      .map((m) => ({
        group: m.kind === 'method' ? 'Methods' : 'Props',
        name: m.name,
        signature: m.type?.text ?? '',
      })),
    ...(d.events ?? []).map((e) => ({
      group: 'Events',
      name: e.name,
      signature: 'CustomEvent',
    })),
    ...(d.cssParts ?? []).map((p) => ({
      group: 'CSS Parts',
      name: p.name,
      signature: 'part',
    })),
    ...(d.cssProperties ?? []).map((p) => ({
      group: 'CSS Tokens',
      name: p.name,
      signature: 'custom property',
    })),
  ];
  const q = query.trim().toLowerCase();
  return q
    ? all.filter((s) => `${s.group} ${s.name}`.toLowerCase().includes(q))
    : all;
}
export function warWordCloudDependencyAudit(pkg: {
  dependencies?: Record<string, string>;
  license?: string;
}): { runtime: string[]; thirdParty: string[]; license: string } {
  const runtime = Object.keys(pkg.dependencies ?? {});
  return {
    runtime,
    thirdParty: runtime.filter((n) => !n.startsWith('@warlockcode/')),
    license: pkg.license ?? 'unknown',
  };
}
export async function warWordCloudNetworkAudit(
  scope: { fetch?: unknown; XMLHttpRequest?: unknown; WebSocket?: unknown },
  action: () => unknown,
): Promise<{ requests: number; channels: string[] }> {
  const channels: string[] = [];
  const restore: (() => void)[] = [];
  for (const [key, label] of [
    ['fetch', 'fetch'],
    ['XMLHttpRequest', 'xhr'],
    ['WebSocket', 'websocket'],
  ] as const) {
    const obj = scope as Record<string, unknown>;
    const original = obj[key];
    if (typeof original !== 'function') continue;
    obj[key] = function (this: unknown, ...args: unknown[]): unknown {
      channels.push(label);
      return (original as (...a: unknown[]) => unknown).apply(this, args);
    };
    restore.push(() => {
      obj[key] = original;
    });
  }
  try {
    await action();
  } finally {
    for (const r of restore) r();
  }
  return { requests: channels.length, channels };
}
export type WarWordCloudFramework =
  'html' | 'react' | 'angular' | 'vue' | 'blazor';
export const warWordCloudPlaygroundDefaults: Readonly<
  Record<string, string | number | boolean>
> = {
  palette: 'categorical',
  shape: 'rectangle',
  renderer: 'auto',
  theme: 'auto',
  locale: 'en',
  searchable: false,
};
export function warWordCloudGenerateCode(
  props: Readonly<Record<string, string | number | boolean>>,
  framework: WarWordCloudFramework,
): string {
  const set = Object.entries(props).filter(
    ([k, v]) => warWordCloudPlaygroundDefaults[k] !== v,
  );
  const kebab = (k: string): string =>
    k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
  const attr = (k: string, v: string | number | boolean): string => {
    if (framework === 'html')
      return v === true ? kebab(k) : `${kebab(k)}="${String(v)}"`;
    if (framework === 'react')
      return typeof v === 'string' ? `${k}="${v}"` : `${k}={${String(v)}}`;
    if (framework === 'angular')
      return typeof v === 'string' ? `${k}="${v}"` : `[${k}]="${String(v)}"`;
    if (framework === 'vue')
      return typeof v === 'string'
        ? `${k}="${v}"`
        : `:${kebab(k)}="${String(v)}"`;
    return typeof v === 'string'
      ? `${k[0]!.toUpperCase()}${k.slice(1)}="${v}"`
      : `${k[0]!.toUpperCase()}${k.slice(1)}="@${String(v)}"`;
  };
  const tag = {
    html: 'war-word-cloud',
    react: 'WarWordCloud',
    angular: 'war-word-cloud-angular',
    vue: 'WarWordCloud',
    blazor: 'WarWordCloud',
  }[framework];
  return `<${tag}${set.map(([k, v]) => ` ${attr(k, v)}`).join('')}></${tag}>`;
}
