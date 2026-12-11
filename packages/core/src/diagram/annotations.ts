import type { DiagramPoint, DiagramRect } from './model.js';

export type DiagramRichMark = 'bold' | 'italic' | 'underline' | 'strike' | 'code';
export interface DiagramRichRun {
  text: string;
  marks: DiagramRichMark[];
  /** Colour token name; never a literal colour. */
  colorToken?: string;
  href?: string;
}
const TAG_MARK: Record<string, DiagramRichMark> = { b: 'bold', strong: 'bold', i: 'italic', em: 'italic', u: 'underline', s: 'strike', del: 'strike', code: 'code' };

/** Parses a safe subset (b, i, u, s, code, br, span[data-color], a[href]) into runs. Everything else is text-only. */
export function diagramParseRichText(html: string): DiagramRichRun[] {
  const runs: DiagramRichRun[] = [];
  const stack: { tag: string; mark?: DiagramRichMark; color?: string; href?: string }[] = [];
  const re = /<(\/?)([a-zA-Z][\w]*)([^>]*)>|([^<]+)/g;
  const decode = (t: string) => t.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');
  for (const m of html.matchAll(re)) {
    if (m[4] !== undefined) {
      const marks = stack.flatMap((s) => (s.mark ? [s.mark] : []));
      const color = [...stack].reverse().find((s) => s.color)?.color;
      const href = [...stack].reverse().find((s) => s.href)?.href;
      runs.push({ text: decode(m[4]), marks: [...new Set(marks)], ...(color ? { colorToken: color } : {}), ...(href ? { href } : {}) });
      continue;
    }
    const tag = m[2]!.toLowerCase();
    if (m[1]) {
      const i = stack.map((s) => s.tag).lastIndexOf(tag);
      if (i >= 0) stack.splice(i, 1);
    } else if (tag === 'br') {
      runs.push({ text: '\n', marks: [] });
    } else if (TAG_MARK[tag]) {
      stack.push({ tag, mark: TAG_MARK[tag] });
    } else if (tag === 'span') {
      const color = /data-color="([\w-]+)"/.exec(m[3]!)?.[1];
      stack.push({ tag, color });
    } else if (tag === 'a') {
      const href = /href="([^"]*)"/.exec(m[3]!)?.[1] ?? '';
      stack.push({ tag, href: /^(https?:|\/|#|mailto:)/i.test(href) ? href : undefined });
    }
  }
  return runs.filter((r) => r.text.length > 0);
}
export function diagramRichTextToPlain(runs: readonly DiagramRichRun[]): string {
  return runs.map((r) => r.text).join('');
}
/** Toggles a mark over the character range [start, end) of the runs (selection formatting). */
export function diagramToggleMark(runs: readonly DiagramRichRun[], mark: DiagramRichMark, start: number, end: number): DiagramRichRun[] {
  const pieces: DiagramRichRun[] = [];
  let pos = 0;
  for (const r of runs) {
    const s = pos;
    const e = pos + r.text.length;
    pos = e;
    const a = Math.max(start, s);
    const b = Math.min(end, e);
    if (a >= b) {
      pieces.push(r);
      continue;
    }
    if (a > s) pieces.push({ ...r, text: r.text.slice(0, a - s) });
    pieces.push({ ...r, text: r.text.slice(a - s, b - s), marks: [...r.marks], __sel: true } as DiagramRichRun);
    if (b < e) pieces.push({ ...r, text: r.text.slice(b - s) });
  }
  const sel = pieces.filter((p) => '__sel' in p);
  const allHave = sel.length > 0 && sel.every((p) => p.marks.includes(mark));
  return pieces.map((p) => {
    if (!('__sel' in p)) return p;
    const { __sel: _drop, ...rest } = p as DiagramRichRun & { __sel?: boolean };
    void _drop;
    return { ...rest, marks: allHave ? rest.marks.filter((m) => m !== mark) : [...new Set([...rest.marks, mark])] };
  });
}
export const DIAGRAM_FORMAT_SHORTCUTS: Readonly<Record<string, DiagramRichMark>> = { b: 'bold', i: 'italic', u: 'underline' };

/** Multi-line editor sizing and key handling. */
export function diagramEditorLines(text: string, minRows = 1, maxRows = 12): number {
  return Math.min(maxRows, Math.max(minRows, text.split('\n').length));
}
export type DiagramNewlineKey = 'shift-enter' | 'enter';
export function diagramEditorKeyAction(
  key: string,
  mods: { shift?: boolean; ctrl?: boolean; meta?: boolean },
  newline: DiagramNewlineKey = 'shift-enter',
): 'newline' | 'commit' | 'cancel' | 'none' {
  if (key === 'Escape') return 'cancel';
  if (key !== 'Enter') return 'none';
  if (mods.ctrl || mods.meta) return 'commit';
  const wantsNewline = newline === 'shift-enter' ? Boolean(mods.shift) : !mods.shift;
  return wantsNewline ? 'newline' : 'commit';
}

/** Inline editing session: begin, change, commit or cancel. */
export class DiagramLabelEditSession {
  private current: string;
  private done = false;
  constructor(readonly targetId: string, readonly original: string) {
    this.current = original;
  }
  change(text: string): void {
    if (!this.done) this.current = text;
  }
  get text(): string {
    return this.current;
  }
  commit(): { changed: boolean; text: string } | null {
    if (this.done) return null;
    this.done = true;
    return { changed: this.current !== this.original, text: this.current };
  }
  cancel(): string {
    this.done = true;
    return this.original;
  }
}

export interface DiagramLabelBoxStyle {
  padding?: number;
  radius?: number;
  borderWidth?: number;
  halo?: number;
}
/** Box drawn behind a label of `textSize`: includes padding and the border; halo widens the stroke only. */
export function diagramLabelBox(origin: DiagramPoint, textSize: { width: number; height: number }, style: DiagramLabelBoxStyle = {}) {
  const pad = style.padding ?? 0;
  const bw = style.borderWidth ?? 0;
  return {
    rect: { x: origin.x - pad - bw, y: origin.y - pad - bw, width: textSize.width + 2 * (pad + bw), height: textSize.height + 2 * (pad + bw) },
    radius: Math.min(style.radius ?? 0, (textSize.height + 2 * pad) / 2),
    haloStrokeWidth: (style.halo ?? 0) * 2,
  };
}

export interface DiagramCallout {
  rect: DiagramRect;
  /** Point the pointer tail aims at. */
  anchor: DiagramPoint;
}
/** Tail of a callout: base on the nearest rect side, tip at the anchor. */
export function diagramCalloutTail(c: DiagramCallout, baseWidth = 12): { base: [DiagramPoint, DiagramPoint]; tip: DiagramPoint; side: 'top' | 'right' | 'bottom' | 'left' } {
  const { rect: r, anchor: a } = c;
  const cx = r.x + r.width / 2;
  const cy = r.y + r.height / 2;
  const dx = (a.x - cx) / (r.width / 2 || 1);
  const dy = (a.y - cy) / (r.height / 2 || 1);
  const half = baseWidth / 2;
  if (Math.abs(dx) > Math.abs(dy)) {
    const x = dx > 0 ? r.x + r.width : r.x;
    const y = Math.min(r.y + r.height - half, Math.max(r.y + half, a.y));
    return { base: [{ x, y: y - half }, { x, y: y + half }], tip: a, side: dx > 0 ? 'right' : 'left' };
  }
  const y = dy > 0 ? r.y + r.height : r.y;
  const x = Math.min(r.x + r.width - half, Math.max(r.x + half, a.x));
  return { base: [{ x: x - half, y }, { x: x + half, y }], tip: a, side: dy > 0 ? 'bottom' : 'top' };
}

export type DiagramAttachMode = 'free' | 'viewport' | 'element';
export interface DiagramAnnotation {
  id: string;
  kind: 'note' | 'text' | 'callout';
  text: string;
  x: number;
  y: number;
  width?: number;
  height?: number;
  colorToken?: string;
  attach?: { mode: DiagramAttachMode; elementId?: string; hideWithElement?: boolean };
}
/** Model position of an annotation for the current viewport and attached element rect. */
export function diagramAnnotationPosition(
  a: DiagramAnnotation,
  viewport: { x: number; y: number; zoom: number },
  elementRect?: DiagramRect,
): DiagramPoint | null {
  const mode = a.attach?.mode ?? 'free';
  if (mode === 'viewport') return { x: (a.x - viewport.x) / viewport.zoom, y: (a.y - viewport.y) / viewport.zoom };
  if (mode === 'element') {
    if (!elementRect) return a.attach?.hideWithElement ? null : { x: a.x, y: a.y };
    return { x: elementRect.x + a.x, y: elementRect.y + a.y };
  }
  return { x: a.x, y: a.y };
}
export const DIAGRAM_NOTE_COLOR_TOKENS = ['note-yellow', 'note-green', 'note-blue', 'note-pink'] as const;
export function diagramCreateNote(id: string, at: DiagramPoint, colorIndex = 0): DiagramAnnotation {
  return { id, kind: 'note', text: '', x: at.x, y: at.y, width: 160, height: 120, colorToken: DIAGRAM_NOTE_COLOR_TOKENS[colorIndex % DIAGRAM_NOTE_COLOR_TOKENS.length] };
}
export function diagramResizeNote(a: DiagramAnnotation, size: { width: number; height: number }, min = { width: 80, height: 60 }): DiagramAnnotation {
  return { ...a, width: Math.max(min.width, size.width), height: Math.max(min.height, size.height) };
}

/** Label offset after a drag: along the path (t) when close, else a perpendicular detach. */
export function diagramLabelDragOffset(
  route: readonly DiagramPoint[],
  drop: DiagramPoint,
): { t: number; offset: number } {
  let total = 0;
  const lens: number[] = [];
  for (let i = 1; i < route.length; i++) {
    const l = Math.hypot(route[i]!.x - route[i - 1]!.x, route[i]!.y - route[i - 1]!.y);
    lens.push(l);
    total += l;
  }
  let best = { t: 0, offset: Infinity, sign: 1 };
  let acc = 0;
  for (let i = 1; i < route.length; i++) {
    const a = route[i - 1]!;
    const b = route[i]!;
    const l = lens[i - 1]!;
    const u = l === 0 ? 0 : Math.max(0, Math.min(1, ((drop.x - a.x) * (b.x - a.x) + (drop.y - a.y) * (b.y - a.y)) / (l * l)));
    const px = a.x + u * (b.x - a.x);
    const py = a.y + u * (b.y - a.y);
    const d = Math.hypot(drop.x - px, drop.y - py);
    if (d < best.offset) best = { t: total === 0 ? 0 : (acc + u * l) / total, offset: d, sign: (b.x - a.x) * (drop.y - py) - (b.y - a.y) * (drop.x - px) >= 0 ? 1 : -1 };
    acc += l;
  }
  return { t: best.t, offset: best.offset === Infinity ? 0 : best.sign * best.offset };
}

/** Base direction of a text from its first strong character (RTL for Hebrew, Arabic, Syriac, Thaana). */
export function diagramTextDirection(text: string): 'ltr' | 'rtl' {
  for (const ch of text) {
    if (/[֐-ࣿיִ-﷿ﹰ-﻿]/.test(ch)) return 'rtl';
    if (/\p{L}/u.test(ch)) return 'ltr';
  }
  return 'ltr';
}
/** CJK and Thai have no spaces: break opportunities fall between characters. */
export function diagramBreakMode(text: string): 'word' | 'char' {
  return /[぀-ヿ㐀-鿿가-힯฀-๿]/.test(text) ? 'char' : 'word';
}
export function diagramWritingMode(text: string, vertical: boolean): 'horizontal-tb' | 'vertical-rl' {
  return vertical && diagramBreakMode(text) === 'char' ? 'vertical-rl' : 'horizontal-tb';
}

/** Accessible name and description of a label, callout or note. */
export function diagramAnnotationAria(a: Pick<DiagramAnnotation, 'kind' | 'text'>, target?: { name?: string }): { role: string; label: string; description?: string; live: 'polite' } {
  const role = 'note';
  return { role, label: a.text || a.kind, description: target?.name ? `About ${target.name}` : undefined, live: 'polite' };
}

/** Undo grouping: edits to the same target within `windowMs` collapse into one transaction. */
export class DiagramTextHistory<T = string> {
  private readonly past: { key: string; value: T; time: number }[] = [];
  private readonly future: { key: string; value: T }[] = [];
  constructor(private readonly windowMs = 800) {}
  record(key: string, before: T, time: number): void {
    const last = this.past[this.past.length - 1];
    if (!(last && last.key === key && time - last.time <= this.windowMs)) this.past.push({ key, value: before, time });
    else last.time = time;
    this.future.length = 0;
  }
  undo(current: T): { key: string; value: T } | null {
    const e = this.past.pop();
    if (!e) return null;
    this.future.push({ key: e.key, value: current });
    return { key: e.key, value: e.value };
  }
  redo(current: T): { key: string; value: T } | null {
    const e = this.future.pop();
    if (!e) return null;
    this.past.push({ key: e.key, value: current, time: -Infinity });
    return e;
  }
  get depth(): number {
    return this.past.length;
  }
}

export const DIAGRAM_ANNOTATIONS_VERSION = 1;
export function diagramSerializeAnnotations(annotations: readonly DiagramAnnotation[], labels: Record<string, DiagramRichRun[]> = {}): string {
  return JSON.stringify({ version: DIAGRAM_ANNOTATIONS_VERSION, annotations, labels });
}
export function diagramRestoreAnnotations(json: string): { annotations: DiagramAnnotation[]; labels: Record<string, DiagramRichRun[]> } {
  const d = JSON.parse(json) as { version: number; annotations: DiagramAnnotation[]; labels?: Record<string, DiagramRichRun[]> };
  if (d.version !== DIAGRAM_ANNOTATIONS_VERSION) throw new Error(`Unsupported annotations version ${String(d.version)}`);
  return { annotations: d.annotations, labels: d.labels ?? {} };
}
