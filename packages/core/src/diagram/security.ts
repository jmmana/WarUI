/** Sanitization, limits, safe import and error model (DIAG-A28). */
export type DiagramSecurityProfile = 'strict' | 'balanced' | 'permissive';
export interface DiagramSecurityLimits {
  maxBytes: number;
  maxStringBytes: number;
  maxNodes: number;
  maxEdges: number;
  maxDepth: number;
  maxPortsPerNode: number;
}
/** F24 coherent presets. */
export const DIAGRAM_SECURITY_PROFILES: Record<
  DiagramSecurityProfile,
  {
    labelMode: 'text' | 'html';
    urlSchemes: string[];
    remoteResources: boolean;
    lenient: boolean;
    limits: DiagramSecurityLimits;
  }
> = {
  strict: {
    labelMode: 'text',
    urlSchemes: ['https'],
    remoteResources: false,
    lenient: false,
    limits: {
      maxBytes: 1_000_000,
      maxStringBytes: 2_000,
      maxNodes: 2_000,
      maxEdges: 5_000,
      maxDepth: 8,
      maxPortsPerNode: 16,
    },
  },
  balanced: {
    labelMode: 'text',
    urlSchemes: ['https', 'http', 'mailto'],
    remoteResources: false,
    lenient: true,
    limits: {
      maxBytes: 5_000_000,
      maxStringBytes: 10_000,
      maxNodes: 10_000,
      maxEdges: 30_000,
      maxDepth: 16,
      maxPortsPerNode: 64,
    },
  },
  permissive: {
    labelMode: 'html',
    urlSchemes: ['https', 'http', 'mailto', 'tel'],
    remoteResources: true,
    lenient: true,
    limits: {
      maxBytes: 50_000_000,
      maxStringBytes: 100_000,
      maxNodes: 100_000,
      maxEdges: 300_000,
      maxDepth: 64,
      maxPortsPerNode: 256,
    },
  },
};
/** F21 one error model. */
export class DiagramSecurityError extends Error {
  constructor(
    readonly code: string,
    readonly severity: 'error' | 'warning',
    message: string,
    readonly source?: string,
  ) {
    super(message);
  }
  toJSON() {
    return {
      code: this.code,
      severity: this.severity,
      message: this.message,
      source: this.source,
    };
  }
}
/** F01 plain text escaping; F02 HTML allowlist sanitizer; F03 chained custom sanitizer. */
export const diagramEscapeText = (s: string) =>
  s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
const ALLOWED_TAGS = new Set([
  'b',
  'i',
  'em',
  'strong',
  'u',
  'br',
  'span',
  'p',
  'ul',
  'ol',
  'li',
  'a',
  'code',
]);
export function diagramSanitizeMarkup(
  html: string,
  o: { schemes?: string[]; extra?: (html: string) => string } = {},
): string {
  const out = html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(
      /<\/?([a-zA-Z][\w-]*)([^>]*)>/g,
      (m, tag: string, attrs: string) => {
        const t = tag.toLowerCase();
        if (!ALLOWED_TAGS.has(t)) return '';
        if (m.startsWith('</')) return `</${t}>`;
        if (t === 'a') {
          const href = /href\s*=\s*"([^"]*)"/i.exec(attrs)?.[1];
          return href && diagramSafeUrl(href, o.schemes)
            ? `<a href="${diagramEscapeText(href)}" rel="noopener noreferrer">`
            : '<a>';
        }
        return `<${t}>`;
      },
    );
  return o.extra ? o.extra(out) : out;
}
/** F04 URL policy. */
export function diagramSafeUrl(
  url: string,
  schemes = ['https', 'http', 'mailto'],
): boolean {
  const u = url.trim().replace(/[\u0000-\u001f\s]/g, '');
  const m = /^([a-z][a-z0-9+.-]*):/i.exec(u);
  return m
    ? schemes.includes(m[1]!.toLowerCase())
    : !u.startsWith('//')
      ? true
      : schemes.includes('https');
}
/** F05 SVG reduced to an allowlist of shapes and attributes. */
const SVG_TAGS = new Set([
  'svg',
  'g',
  'path',
  'rect',
  'circle',
  'ellipse',
  'line',
  'polyline',
  'polygon',
  'text',
  'title',
  'desc',
]);
const SVG_ATTRS = new Set([
  'd',
  'x',
  'y',
  'cx',
  'cy',
  'r',
  'rx',
  'ry',
  'width',
  'height',
  'points',
  'x1',
  'y1',
  'x2',
  'y2',
  'viewBox',
  'transform',
  'class',
  'id',
  'fill',
  'stroke',
  'stroke-width',
  'opacity',
]);
export function diagramSanitizeSvg(svg: string): string {
  return svg
    .replace(/<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<!DOCTYPE[^>]*>/gi, '')
    .replace(/<(script|style|foreignObject)[\s\S]*?<\/\1>/gi, '')
    .replace(
      /<\/?([a-zA-Z][\w:-]*)([^>]*?)(\/?)>/g,
      (m, tag: string, attrs: string, self: string) => {
        const t = tag.toLowerCase();
        if (!SVG_TAGS.has(t)) return '';
        if (m.startsWith('</')) return `</${t}>`;
        const kept = [...attrs.matchAll(/([\w:-]+)\s*=\s*"([^"]*)"/g)]
          .filter(
            ([, k, v]) =>
              SVG_ATTRS.has(k!) && !/url\s*\(|javascript:/i.test(v!),
          )
          .map(([, k, v]) => `${k}="${diagramEscapeText(v!)}"`);
        return `<${t}${kept.length ? ' ' + kept.join(' ') : ''}${self}>`;
      },
    );
}
/** F06, F07 CSP and Trusted Types readiness descriptors. */
export const diagramCspReport = (
  usesInlineStyle = false,
  usesEval = false,
) => ({
  ok: !usesInlineStyle && !usesEval,
  requires: { 'script-src': "'self'", 'style-src': "'self'" },
  violations: [
    ...(usesEval ? ['eval'] : []),
    ...(usesInlineStyle ? ['inline-style'] : []),
  ],
});
export function diagramTrustedTypesPolicy(
  tt:
    | {
        createPolicy(
          name: string,
          rules: { createHTML(s: string): string },
        ): unknown;
      }
    | undefined,
  name = 'warui-diagram',
) {
  return tt
    ? {
        policy: tt.createPolicy(name, {
          createHTML: (s) => diagramSanitizeMarkup(s),
        }),
        name,
        mode: 'trusted-types' as const,
      }
    : { policy: null, name, mode: 'sanitize-only' as const };
}
/** F08 safe JSON copy without prototype pollution keys. */
export function diagramSafeParse(json: string, maxDepth = 32): unknown {
  const bad = new Set(['__proto__', 'constructor', 'prototype']);
  const clean = (v: unknown, d: number): unknown => {
    if (d > maxDepth)
      throw new DiagramSecurityError(
        'depth',
        'error',
        'Document is nested too deeply',
      );
    if (Array.isArray(v)) return v.map((x) => clean(x, d + 1));
    if (v && typeof v === 'object')
      return Object.fromEntries(
        Object.entries(v)
          .filter(([k]) => !bad.has(k))
          .map(([k, x]) => [k, clean(x, d + 1)]),
      );
    return v;
  };
  return clean(JSON.parse(json), 0);
}
/** F09 schema validation of imported documents. */
export function diagramValidateDocument(doc: unknown): DiagramSecurityError[] {
  const errs: DiagramSecurityError[] = [];
  const d = doc as {
    version?: unknown;
    nodes?: unknown;
    edges?: unknown;
  } | null;
  if (!d || typeof d !== 'object')
    return [
      new DiagramSecurityError('schema', 'error', 'Document must be an object'),
    ];
  if (typeof d.version !== 'number')
    errs.push(
      new DiagramSecurityError(
        'schema.version',
        'error',
        'version must be a number',
        'version',
      ),
    );
  if (!Array.isArray(d.nodes))
    errs.push(
      new DiagramSecurityError(
        'schema.nodes',
        'error',
        'nodes must be an array',
        'nodes',
      ),
    );
  else
    (d.nodes as { id?: unknown; x?: unknown; y?: unknown }[]).forEach(
      (n, i) => {
        if (
          typeof n?.id !== 'string' ||
          !Number.isFinite(n.x) ||
          !Number.isFinite(n.y)
        )
          errs.push(
            new DiagramSecurityError(
              'schema.node',
              'error',
              `node ${i} needs id, x and y`,
              `nodes[${i}]`,
            ),
          );
      },
    );
  if (!Array.isArray(d.edges))
    errs.push(
      new DiagramSecurityError(
        'schema.edges',
        'error',
        'edges must be an array',
        'edges',
      ),
    );
  return errs;
}
/** F10 XML hardening: refuse DTDs and entities before parsing. */
export function diagramCheckXml(xml: string): DiagramSecurityError | null {
  if (/<!DOCTYPE/i.test(xml))
    return new DiagramSecurityError(
      'xml.dtd',
      'error',
      'DTD declarations are not allowed',
    );
  if (
    /<!ENTITY/i.test(xml) ||
    /&(?!amp;|lt;|gt;|quot;|apos;|#\d+;|#x[0-9a-f]+;)\w+;/i.test(xml)
  )
    return new DiagramSecurityError(
      'xml.entity',
      'error',
      'Custom entities are not allowed',
    );
  return null;
}
/** F11, F12 limits. */
export function diagramCheckLimits(
  doc: {
    nodes?: {
      id?: string;
      parentId?: string | null;
      ports?: unknown[];
      [k: string]: unknown;
    }[];
    edges?: unknown[];
  },
  rawBytes: number,
  l: DiagramSecurityLimits,
): DiagramSecurityError[] {
  const e: DiagramSecurityError[] = [];
  if (rawBytes > l.maxBytes)
    e.push(
      new DiagramSecurityError(
        'limit.bytes',
        'error',
        `Document exceeds ${l.maxBytes} bytes`,
      ),
    );
  if ((doc.nodes?.length ?? 0) > l.maxNodes)
    e.push(new DiagramSecurityError('limit.nodes', 'error', 'Too many nodes'));
  if ((doc.edges?.length ?? 0) > l.maxEdges)
    e.push(new DiagramSecurityError('limit.edges', 'error', 'Too many edges'));
  const by = new Map((doc.nodes ?? []).map((n) => [n.id, n]));
  for (const n of doc.nodes ?? []) {
    if ((n.ports?.length ?? 0) > l.maxPortsPerNode)
      e.push(
        new DiagramSecurityError(
          'limit.ports',
          'error',
          `Node ${n.id} has too many ports`,
          n.id,
        ),
      );
    let d = 0;
    const seen = new Set<string | undefined>();
    for (
      let p = n.parentId ? by.get(n.parentId) : undefined;
      p && !seen.has(p.id);
      p = p.parentId ? by.get(p.parentId) : undefined
    ) {
      seen.add(p.id);
      d++;
    }
    if (d > l.maxDepth)
      e.push(
        new DiagramSecurityError(
          'limit.depth',
          'error',
          `Node ${n.id} is nested too deeply`,
          n.id,
        ),
      );
    for (const [k, v] of Object.entries(n))
      if (typeof v === 'string' && v.length > l.maxStringBytes)
        e.push(
          new DiagramSecurityError(
            'limit.string',
            'error',
            `Field ${k} is too long`,
            n.id,
          ),
        );
  }
  return e;
}
/** F13 declarative property path grammar (no eval). */
export function diagramEvalPath(obj: unknown, path: string): unknown {
  return path
    .split('.')
    .reduce<unknown>(
      (o, k) =>
        o && typeof o === 'object' && Object.prototype.hasOwnProperty.call(o, k)
          ? (o as Record<string, unknown>)[k]
          : undefined,
      obj,
    );
}
export function diagramEvalCondition(obj: unknown, cond: string): boolean {
  const m = /^\s*([\w.]+)\s*(==|!=|>=|<=|>|<)\s*(.+?)\s*$/.exec(cond);
  if (!m) return false;
  const left = diagramEvalPath(obj, m[1]!);
  const rawR = m[3]!;
  const right: unknown = /^-?\d+(\.\d+)?$/.test(rawR)
    ? Number(rawR)
    : rawR === 'true'
      ? true
      : rawR === 'false'
        ? false
        : rawR.replace(/^['"]|['"]$/g, '');
  switch (m[2]) {
    case '==':
      return left === right;
    case '!=':
      return left !== right;
    case '>':
      return (left as number) > (right as number);
    case '<':
      return (left as number) < (right as number);
    case '>=':
      return (left as number) >= (right as number);
    default:
      return (left as number) <= (right as number);
  }
}
/** F14 lenient import skips invalid items; strict rejects. */
export function diagramImportDocument(
  doc: {
    nodes: { id?: unknown; x?: unknown; y?: unknown }[];
    edges: { from?: unknown; to?: unknown }[];
  },
  mode: 'strict' | 'lenient',
) {
  const skipped: string[] = [];
  const nodes = doc.nodes.filter((n, i) => {
    const ok =
      typeof n.id === 'string' && Number.isFinite(n.x) && Number.isFinite(n.y);
    if (!ok) skipped.push(`nodes[${i}]`);
    return ok;
  });
  const ids = new Set(nodes.map((n) => n.id));
  const edges = doc.edges.filter((e, i) => {
    const ok = ids.has(e.from) && ids.has(e.to);
    if (!ok) skipped.push(`edges[${i}]`);
    return ok;
  });
  return mode === 'strict' && skipped.length
    ? { ok: false as const, skipped, nodes: [], edges: [] }
    : { ok: true as const, skipped, nodes, edges };
}
/** F15 isolate a throwing template. */
export function diagramSafeRender<T>(
  render: () => T,
  fallback: T,
  onError?: (e: unknown) => void,
): T {
  try {
    return render();
  } catch (e) {
    onError?.(e);
    return fallback;
  }
}
/** F16 time-budgeted layout in chunks. */
export function diagramBudgetedRun<T>(
  steps: readonly (() => T)[],
  budgetMs: number,
  now: () => number = () => performance.now(),
) {
  const start = now(),
    done: T[] = [];
  for (const s of steps) {
    if (now() - start > budgetMs)
      return { complete: false, done, remaining: steps.length - done.length };
    done.push(s());
  }
  return { complete: true, done, remaining: 0 };
}
/** F17, F18 pasted and dropped content checks. */
export function diagramCheckPaste(
  kind: 'fragment' | 'html' | 'text' | 'image',
  content: string,
  profile: DiagramSecurityProfile = 'balanced',
) {
  const p = DIAGRAM_SECURITY_PROFILES[profile];
  if (content.length > p.limits.maxBytes)
    return {
      ok: false as const,
      error: new DiagramSecurityError(
        'paste.size',
        'error',
        'Pasted content is too large',
      ),
    };
  if (kind === 'html')
    return {
      ok: true as const,
      value: diagramSanitizeMarkup(content, { schemes: p.urlSchemes }),
    };
  if (kind === 'text') return { ok: true as const, value: content };
  return { ok: true as const, value: content };
}
const SIGNATURES: Record<string, number[]> = {
  png: [0x89, 0x50, 0x4e, 0x47],
  jpg: [0xff, 0xd8, 0xff],
  gif: [0x47, 0x49, 0x46],
  pdf: [0x25, 0x50, 0x44, 0x46],
};
export function diagramCheckFile(
  f: { name: string; type: string; bytes: readonly number[] },
  allowed: string[] = ['png', 'jpg', 'json', 'svg'],
) {
  const ext = f.name.split('.').pop()?.toLowerCase() ?? '';
  if (!allowed.includes(ext)) return { ok: false, reason: 'extension' };
  const sig = SIGNATURES[ext];
  if (sig && !sig.every((b, i) => f.bytes[i] === b))
    return { ok: false, reason: 'signature' };
  const mimeOk = (
    {
      png: 'image/png',
      jpg: 'image/jpeg',
      json: 'application/json',
      svg: 'image/svg+xml',
    } as Record<string, string>
  )[ext];
  return mimeOk && f.type && f.type !== mimeOk
    ? { ok: false, reason: 'mime' }
    : { ok: true, reason: '' };
}
/** F19 sanitized export of labels. */
export const diagramSanitizeForExport = (labels: readonly string[]) =>
  labels.map((l) => diagramEscapeText(l));
/** F20 all-or-nothing transaction. */
export function diagramAtomic<S>(
  state: S,
  ops: readonly ((s: S) => S)[],
): { ok: boolean; state: S; failedAt?: number } {
  let cur = state;
  for (let i = 0; i < ops.length; i++) {
    try {
      cur = ops[i]!(cur);
    } catch {
      return { ok: false, state, failedAt: i };
    }
  }
  return { ok: true, state: cur };
}
/** F22 remote resources blocked by default. */
export const diagramResourceAllowed = (
  url: string,
  o: { allowRemote?: boolean; allowList?: string[] } = {},
) =>
  !/^[a-z]+:\/\//i.test(url) && !url.startsWith('//')
    ? true
    : !!o.allowRemote &&
      (!o.allowList || o.allowList.some((h) => url.includes(h)));
/** F23 hostile graph detection. */
export function diagramDetectHostile(
  nodes: readonly { id: string; parentId?: string | null }[],
  edges: readonly { from: string; to: string }[],
): string[] {
  const out: string[] = [],
    ids = new Set<string>();
  for (const n of nodes) {
    if (ids.has(n.id)) out.push(`duplicate-id:${n.id}`);
    ids.add(n.id);
  }
  edges.forEach((e, i) => {
    if (!ids.has(e.from) || !ids.has(e.to)) out.push(`dangling-edge:${i}`);
    if (e.from === e.to) out.push(`self-loop:${i}`);
  });
  const by = new Map(nodes.map((n) => [n.id, n]));
  for (const n of nodes) {
    const seen = new Set([n.id]);
    for (
      let p = n.parentId ? by.get(n.parentId) : undefined;
      p;
      p = p.parentId ? by.get(p.parentId) : undefined
    ) {
      if (seen.has(p.id)) {
        out.push(`parent-cycle:${n.id}`);
        break;
      }
      seen.add(p.id);
    }
  }
  return out;
}
/** F25 seeded fuzz inputs. */
export function diagramFuzzInputs(seed: number, n = 10): string[] {
  let s = seed;
  const r = () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296;
  const pieces = [
    '{',
    '}',
    '[',
    ']',
    '"',
    '<',
    '>',
    '&',
    '<!DOCTYPE',
    '</',
    '__proto__',
    'null',
    '\u0000',
    'javascript:',
    '<script>',
    '1e999',
  ];
  return Array.from({ length: n }, () =>
    Array.from(
      { length: 3 + Math.floor(r() * 12) },
      () => pieces[Math.floor(r() * pieces.length)],
    ).join(''),
  );
}
