/**
 * Label text helpers of WarDiagram (A05): wrapping, overflow, validation,
 * data-bound templates, positions and orientation along edges, collision
 * avoidance, zoom-aware detail and find highlighting. No DOM access.
 */

export type DiagramWrapMode = 'none' | 'word' | 'char';

export interface DiagramWrapOptions {
  maxWidth: number;
  mode?: DiagramWrapMode;
  /** Width of a string; defaults to 7 px per character. */
  measure?: (text: string) => number;
}

const defaultMeasure = (text: string) => text.length * 7;

/** Splits a label into lines that fit `maxWidth`; words longer than a line are broken. */
export function wrapDiagramLabel(text: string, options: DiagramWrapOptions): string[] {
  const measure = options.measure ?? defaultMeasure;
  const mode = options.mode ?? 'word';
  const paragraphs = text.split('\n');
  if (mode === 'none') return paragraphs;
  const lines: string[] = [];
  for (const paragraph of paragraphs) {
    const tokens = mode === 'char' ? Array.from(paragraph) : paragraph.split(/(\s+)/).filter((t) => t !== '');
    let line = '';
    for (const token of tokens) {
      const candidate = line + token;
      if (measure(candidate.trimEnd()) <= options.maxWidth) {
        line = candidate;
        continue;
      }
      if (line.trim()) lines.push(line.trimEnd());
      line = /^\s+$/.test(token) ? '' : token;
      while (line && measure(line) > options.maxWidth && line.length > 1) {
        let cut = line.length - 1;
        while (cut > 1 && measure(line.slice(0, cut)) > options.maxWidth) cut -= 1;
        lines.push(line.slice(0, cut));
        line = line.slice(cut);
      }
    }
    lines.push(line.trimEnd());
  }
  return lines;
}

export type DiagramOverflowMode = 'clip' | 'ellipsis' | 'shrink' | 'grow';

export interface DiagramOverflowResult {
  lines: string[];
  /** Font scale 0 < s <= 1 for `shrink`. */
  scale: number;
  /** Extra height in px for `grow`. */
  extraHeight: number;
  truncated: boolean;
}

/** Fits wrapped lines into `maxLines` using the overflow mode. */
export function applyLabelOverflow(
  lines: readonly string[],
  maxLines: number,
  mode: DiagramOverflowMode,
  lineHeight = 16,
  ellipsis = '…',
): DiagramOverflowResult {
  if (lines.length <= maxLines) return { lines: [...lines], scale: 1, extraHeight: 0, truncated: false };
  if (mode === 'grow') return { lines: [...lines], scale: 1, extraHeight: (lines.length - maxLines) * lineHeight, truncated: false };
  if (mode === 'shrink') return { lines: [...lines], scale: Math.max(0.5, maxLines / lines.length), extraHeight: 0, truncated: false };
  const kept = lines.slice(0, maxLines);
  if (mode === 'ellipsis') kept[maxLines - 1] = kept[maxLines - 1]!.replace(/\s*\S?$/, '') + ellipsis;
  return { lines: kept, scale: 1, extraHeight: 0, truncated: true };
}

export interface DiagramLabelEditRules {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  /** Lines allowed; 1 rejects newlines. */
  maxLines?: number;
  pattern?: RegExp;
}

export interface DiagramLabelEditResult {
  valid: boolean;
  value: string;
  errors: string[];
}

/** Validates and normalises an edited label; control characters are removed. */
export function validateLabelEdit(raw: string, rules: DiagramLabelEditRules = {}): DiagramLabelEditResult {
  // eslint-disable-next-line no-control-regex
  const value = raw.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').replace(/\r\n?/g, '\n');
  const errors: string[] = [];
  if (rules.required && !value.trim()) errors.push('required');
  if (rules.minLength !== undefined && value.length < rules.minLength) errors.push('too-short');
  if (rules.maxLength !== undefined && value.length > rules.maxLength) errors.push('too-long');
  if (rules.maxLines !== undefined && value.split('\n').length > rules.maxLines) errors.push('too-many-lines');
  if (rules.pattern && !rules.pattern.test(value)) errors.push('pattern');
  return { valid: errors.length === 0, value, errors };
}

/** Fills `{{path.to.value}}` from data. The result is plain text: markup is never interpreted. */
export function renderLabelTemplate(template: string, data: unknown, missing = ''): string {
  return template.replace(/\{\{\s*([\w.$-]+)\s*\}\}/g, (_m, path: string) => {
    let value: unknown = data;
    for (const key of path.split('.')) {
      if (value === null || typeof value !== 'object') return missing;
      value = (value as Record<string, unknown>)[key];
    }
    return value === undefined || value === null ? missing : String(value as string | number | boolean);
  });
}

export interface DiagramPointXY {
  x: number;
  y: number;
}

/** Point and tangent angle (degrees) at fraction `t` of a polyline's length. */
export function pointAlongPolyline(points: readonly DiagramPointXY[], t: number): { x: number; y: number; angle: number } {
  if (points.length === 0) return { x: 0, y: 0, angle: 0 };
  if (points.length === 1) return { ...points[0]!, angle: 0 };
  const lengths: number[] = [];
  let total = 0;
  for (let i = 1; i < points.length; i += 1) {
    const l = Math.hypot(points[i]!.x - points[i - 1]!.x, points[i]!.y - points[i - 1]!.y);
    lengths.push(l);
    total += l;
  }
  let remaining = Math.min(1, Math.max(0, t)) * total;
  for (let i = 0; i < lengths.length; i += 1) {
    const l = lengths[i]!;
    if (remaining <= l || i === lengths.length - 1) {
      const a = points[i]!;
      const b = points[i + 1]!;
      const f = l === 0 ? 0 : Math.min(1, remaining / l);
      return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, angle: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI };
    }
    remaining -= l;
  }
  return { ...points[points.length - 1]!, angle: 0 };
}

export type DiagramLabelOrientation = 'horizontal' | 'along' | 'upright';

/** Rotation for a label on an edge. `upright` follows the edge but never renders upside down. */
export function labelRotation(angle: number, orientation: DiagramLabelOrientation): number {
  if (orientation === 'horizontal') return 0;
  let a = ((angle % 360) + 360) % 360;
  if (a > 180) a -= 360;
  if (orientation === 'upright' && (a > 90 || a < -90)) a += a > 0 ? -180 : 180;
  return a;
}

export interface DiagramLabelBox {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

const overlaps = (a: DiagramLabelBox, b: DiagramLabelBox, gap: number) =>
  a.x < b.x + b.width + gap && b.x < a.x + a.width + gap && a.y < b.y + b.height + gap && b.y < a.y + a.height + gap;

/** Pushes overlapping labels apart vertically, in input order; the first label of a cluster stays put. */
export function avoidLabelCollisions(labels: readonly DiagramLabelBox[], gap = 2): DiagramLabelBox[] {
  const placed: DiagramLabelBox[] = [];
  for (const label of labels) {
    let next = { ...label };
    for (let guard = 0; guard < labels.length + 1; guard += 1) {
      const hit = placed.find((p) => overlaps(p, next, gap));
      if (!hit) break;
      next = { ...next, y: hit.y + hit.height + gap };
    }
    placed.push(next);
  }
  return placed;
}

export type DiagramLabelDetail = 'full' | 'short' | 'hidden';

/** Zoom-aware detail: full text at readable zoom, a short form when small, nothing when illegible. */
export function labelDetailForZoom(zoom: number, thresholds: { short: number; hidden: number } = { short: 0.7, hidden: 0.35 }): DiagramLabelDetail {
  if (zoom < thresholds.hidden) return 'hidden';
  if (zoom < thresholds.short) return 'short';
  return 'full';
}

export function shortenLabel(text: string, max = 8): string {
  const chars = Array.from(text);
  return chars.length <= max ? text : chars.slice(0, max - 1).join('') + '…';
}

export interface DiagramTextRange {
  start: number;
  end: number;
}

/** Case- and accent-insensitive match ranges of `query` in `text` for highlighting. */
export function findTextRanges(text: string, query: string): DiagramTextRange[] {
  if (!query) return [];
  const fold = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  const folded = fold(text);
  const q = fold(query);
  if (folded.length !== text.length) return [];
  const out: DiagramTextRange[] = [];
  let at = folded.indexOf(q);
  while (at >= 0) {
    out.push({ start: at, end: at + q.length });
    at = folded.indexOf(q, at + q.length);
  }
  return out;
}
