/** Logical alignment, wrapping, IME editing, per-label language, themed tokens (DIAG-A24 gaps, DIAG-A25 gaps). */
type Dir = 'ltr' | 'rtl';
type Pt = { x: number; y: number };

/** A24-F10 logical alignment (start/center/end) to a physical anchor. */
export function diagramLogicalAlign(
  align: 'start' | 'center' | 'end' | 'left' | 'right',
  dir: Dir,
): 'left' | 'center' | 'right' {
  if (align === 'left' || align === 'right' || align === 'center') return align;
  return align === 'start'
    ? dir === 'rtl'
      ? 'right'
      : 'left'
    : dir === 'rtl'
      ? 'left'
      : 'right';
}
/** A24-F13 wrap at locale word boundaries using Intl.Segmenter when present, falling back to spaces and CJK characters. */
export function diagramWrapLocale(
  text: string,
  maxChars: number,
  locale = 'en',
): string[] {
  const Seg = (
    Intl as unknown as {
      Segmenter?: new (
        l: string,
        o: { granularity: string },
      ) => { segment(s: string): Iterable<{ segment: string }> };
    }
  ).Segmenter;
  const parts = Seg
    ? [...new Seg(locale, { granularity: 'word' }).segment(text)].map(
        (s) => s.segment,
      )
    : text.split(/(\s+|(?=[぀-ヿ㐀-鿿]))/).filter(Boolean);
  const lines: string[] = [];
  let cur = '';
  for (const p of parts) {
    if ([...(cur + p)].length > maxChars && cur) {
      lines.push(cur.trimEnd());
      cur = p.trimStart();
    } else cur += p;
  }
  if (cur.trim()) lines.push(cur.trim());
  return lines;
}
/** A24-F14 edge label rotation stays upright; offset follows logical start/middle/end. */
export function diagramEdgeLabelPlacement(
  route: readonly Pt[],
  where: 'start' | 'middle' | 'end',
  dir: Dir,
) {
  const logical =
    dir === 'rtl' && where !== 'middle'
      ? where === 'start'
        ? 'end'
        : 'start'
      : where;
  const t = logical === 'start' ? 0.15 : logical === 'end' ? 0.85 : 0.5;
  const a = route[0]!,
    b = route[route.length - 1]!;
  const p = { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
  let angle = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
  if (angle > 90 || angle < -90) angle += 180;
  return {
    ...p,
    rotation: ((((angle + 180) % 360) + 360) % 360) - 180,
    upright: true,
  };
}
/** A24-F16 logical port sides and arrow direction under mirroring. */
export function diagramLogicalPort(
  side: 'inline-start' | 'inline-end' | 'block-start' | 'block-end',
  dir: Dir,
) {
  const physical =
    side === 'inline-start'
      ? dir === 'rtl'
        ? 'right'
        : 'left'
      : side === 'inline-end'
        ? dir === 'rtl'
          ? 'left'
          : 'right'
        : side === 'block-start'
          ? 'top'
          : 'bottom';
  return { side: physical, arrowFlip: false, mirrorGlyph: false };
}
/** A24-F20 IME composition: navigation and commit keys are ignored while composing. */
export function diagramEditorKeyDuringIme(
  state: { composing: boolean },
  key: string,
): 'commit' | 'cancel' | 'ignore' | 'pass' {
  if (state.composing)
    return key === 'Enter' || key === 'Escape' || key.startsWith('Arrow')
      ? 'ignore'
      : 'pass';
  return key === 'Enter' ? 'commit' : key === 'Escape' ? 'cancel' : 'pass';
}
export class DiagramImeSession {
  composing = false;
  text = '';
  private events: string[] = [];
  handle(
    ev: 'compositionstart' | 'compositionupdate' | 'compositionend',
    data = '',
  ) {
    this.events.push(ev);
    if (ev === 'compositionstart') this.composing = true;
    if (ev === 'compositionupdate') this.text = data;
    if (ev === 'compositionend') {
      this.composing = false;
      this.text = data;
    }
    return this.composing;
  }
  get log() {
    return [...this.events];
  }
}
/** A24-F21 caret screen position under zoom, pan and rotation (for the IME candidate window). */
export function diagramCaretScreenPosition(
  local: Pt,
  node: { x: number; y: number; rotation?: number },
  view: { x: number; y: number; zoom: number },
  dir: Dir = 'ltr',
  width = 0,
) {
  const lx = dir === 'rtl' ? width - local.x : local.x;
  const r = ((node.rotation ?? 0) * Math.PI) / 180;
  const wx = node.x + lx * Math.cos(r) - local.y * Math.sin(r),
    wy = node.y + lx * Math.sin(r) + local.y * Math.cos(r);
  return { x: wx * view.zoom + view.x, y: wy * view.zoom + view.y };
}
/** A24-F22 direction auto-detected from the typed text with a manual toggle. */
export function diagramEditorDirection(text: string, override?: Dir): Dir {
  if (override) return override;
  const m = /[֐-ࣿיִ-﷿ﹰ-﻿]|[A-Za-zÀ-ɏ]/.exec(text);
  return m && /[֐-ࣿיִ-﷿ﹰ-﻿]/.test(m[0]) ? 'rtl' : 'ltr';
}
export const diagramHomeEndTarget = (
  key: 'Home' | 'End',
  dir: Dir,
): 'visual-left' | 'visual-right' =>
  (key === 'Home') === (dir === 'ltr') ? 'visual-left' : 'visual-right';
/** A24-F24 per-element language and direction. */
export function diagramElementLang(
  el: { lang?: string; dir?: Dir | 'auto'; text?: string },
  parent: { lang: string; dir: Dir },
) {
  const lang = el.lang ?? parent.lang;
  const dir =
    el.dir === 'auto' || (!el.dir && el.lang)
      ? diagramEditorDirection(el.text ?? '')
      : (el.dir ?? parent.dir);
  return { attrs: `lang="${lang}" dir="${dir}"`, lang, dir };
}
/** A24-F25 export keeps direction, bidi isolation, lang and numbering system. */
export function diagramExportTextAttrs(
  labels: readonly { text: string; lang?: string; dir?: Dir }[],
  root: { lang: string; dir: Dir; numbering?: string },
) {
  return {
    root: `lang="${root.lang}" dir="${root.dir}"${root.numbering ? ` data-numbering="${root.numbering}"` : ''}`,
    labels: labels.map((l) => ({
      text: `⁨${l.text}⁩`,
      lang: l.lang ?? root.lang,
      dir: l.dir ?? root.dir,
    })),
  };
}

/** A25-F04 high contrast and forced colours token map (roles only, no colours). */
export function diagramHighContrastTokens(o: {
  forcedColors?: boolean;
  highContrast?: boolean;
}) {
  const on = !!(o.forcedColors || o.highContrast);
  return on
    ? {
        strokeWidth: 3,
        outline: 'system.text',
        fill: 'system.background',
        text: 'system.text',
        selection: 'system.highlight',
        cues: ['dash', 'icon', 'pattern'],
      }
    : null;
}
/** A25-F06 scoped token overrides cascading down a subtree. */
export function diagramScopedTokens(
  nodes: readonly {
    id: string;
    parentId?: string | null;
    tokens?: Record<string, string>;
  }[],
  base: Record<string, string>,
) {
  const by = new Map(nodes.map((n) => [n.id, n]));
  const resolve = (id: string): Record<string, string> => {
    const n = by.get(id);
    if (!n) return base;
    return { ...(n.parentId ? resolve(n.parentId) : base), ...n.tokens };
  };
  return Object.fromEntries(nodes.map((n) => [n.id, resolve(n.id)]));
}
/** A25-F09 link tokens with named presets. */
export interface DiagramLinkTokens {
  stroke: string;
  width: number;
  dash: string;
  opacity: number;
  arrow: 'triangle' | 'open' | 'none';
  arrowSize: number;
  cornerRadius: number;
}
export function diagramLinkStyle(
  preset: string | undefined,
  presets: Record<string, Partial<DiagramLinkTokens>>,
  override: Partial<DiagramLinkTokens> = {},
): DiagramLinkTokens {
  return {
    stroke: 'link.stroke',
    width: 2,
    dash: 'none',
    opacity: 1,
    arrow: 'triangle',
    arrowSize: 8,
    cornerRadius: 0,
    ...(preset ? presets[preset] : {}),
    ...override,
  };
}
/** A25-F10 label halo tokens keep text readable over links. */
export function diagramLabelTokens(
  kind: 'node' | 'link' | 'port' | 'badge',
  overLink = false,
) {
  const base = {
    node: { font: 14, halo: 0 },
    link: { font: 12, halo: 3 },
    port: { font: 10, halo: 2 },
    badge: { font: 10, halo: 0 },
  }[kind];
  return {
    fontSize: base.font,
    haloWidth: overLink ? Math.max(base.halo, 3) : base.halo,
    haloToken: 'surface.background',
    classes: [`label-${kind}`],
  };
}
/** A25-F15 style-only updates restyle affected elements and skip layout. */
export function diagramStyleUpdatePlan(
  changes: readonly { id: string; fields: readonly string[] }[],
  layoutFields: readonly string[] = [
    'x',
    'y',
    'width',
    'height',
    'text',
    'ports',
  ],
) {
  const restyle = changes
    .filter((c) => c.fields.every((f) => !layoutFields.includes(f)))
    .map((c) => c.id);
  const relayout = changes
    .filter((c) => c.fields.some((f) => layoutFields.includes(f)))
    .map((c) => c.id);
  return { restyle, relayout, needsLayout: relayout.length > 0 };
}
/** A25-F18 density multiplier. */
export function diagramDensity(
  multiplier: number,
  base = { spacing: 16, padding: 8, port: 8, font: 14, hit: 24 },
) {
  const m = Math.min(2, Math.max(0.5, multiplier));
  return Object.fromEntries(
    Object.entries(base).map(([k, v]) => [k, Math.round(v * m * 100) / 100]),
  );
}
/** A25-F24 inline resolved token values into exports, with a print theme. */
export function diagramResolveForExport(
  tokens: Record<string, string>,
  themes: Record<string, Record<string, string>>,
  theme: string,
  printTheme?: string,
) {
  const picked = printTheme && themes[printTheme] ? printTheme : theme;
  const merged = { ...tokens, ...themes[picked] };
  return {
    theme: picked,
    values: merged,
    css: Object.entries(merged)
      .map(([k, v]) => `--${k.replace(/\./g, '-')}: ${v};`)
      .join(' '),
  };
}
