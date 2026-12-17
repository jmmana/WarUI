import type { CodeViewHost } from './code-view-host.js';
import type { Seg } from './code-view-types.js';
import type { CodeDiagnostic } from '@warlockcode/warui-core/code-view';
import { type TemplateResult, html, nothing } from 'lit';
import { computeElidedLines } from './code-view-fold.js';
import { formatCodeView } from './code-view-messages.js';
import { getBrackets, getTokensFor } from './code-view-tokens.js';
import {
  hostileChars,
  hostileGlobal,
  rtlChars,
} from './code-view-constants.js';

/** Wraps spaces and tabs in spans drawn by CSS; the characters themselves stay in the text (CODEV-A01-F14). */
export function getWhitespace(
  host: CodeViewHost,
  value: string,
): (string | TemplateResult)[] | string {
  if (!/[ \t]/.test(value)) return renderText(host, value);
  return value
    .split(/([ \t]+)/)
    .filter((x) => x !== '')
    .map((x) =>
      /^[ \t]/.test(x)
        ? html`<span class=${x[0] === '\t' ? 'ws ws-tab' : 'ws ws-space'}
            >${x}</span
          >`
        : renderText(host, x),
    ) as (string | TemplateResult)[];
}

/** Text for the code view. */
export function renderText(
  host: CodeViewHost,
  value: string,
): (string | TemplateResult)[] | string {
  if (!hostileChars.test(value)) return value;
  const out: (string | TemplateResult)[] = [];
  let last = 0;
  hostileGlobal.lastIndex = 0;
  for (let m = hostileGlobal.exec(value); m; m = hostileGlobal.exec(value)) {
    if (m.index > last) out.push(value.slice(last, m.index));
    const code = `U+${m[0].codePointAt(0)!.toString(16).toUpperCase().padStart(4, '0')}`;
    out.push(
      html`<span
        class="ctl"
        part="control"
        data-code=${code}
        title=${formatCodeView(host.msg.hiddenCharacter, { code })}
        >${m[0]}</span
      >`,
    );
    last = m.index + m[0].length;
  }
  if (last < value.length) out.push(value.slice(last));
  return out;
}

/** What one segment renders to. */
type SegmentView = TemplateResult | string | (string | TemplateResult)[];

/** Everything one line needs to be cut into segments. */
interface SegmentContext {
  line: string;
  tokens: ReturnType<typeof getTokensFor>;
  marks: NonNullable<ReturnType<CodeViewHost['marks']['get']>>;
  anns: NonNullable<ReturnType<CodeViewHost['annByLine']['get']>>;
  ranges: { d: CodeDiagnostic; start: number; end: number }[];
  points: number[];
}

/** Collects the tokens, marks, annotations and diagnostic ranges of a line with the points where it must be cut. */
function resolveSegmentContext(host: CodeViewHost, i: number): SegmentContext {
  const full = host.rawLines[i] ?? '';
  const cap = host.maxLineLength > 0 ? host.maxLineLength : Infinity;
  const cut = full.length > cap && !host._expanded.has(i);
  const line = cut ? full.slice(0, cap) : full;
  const tokens = getTokensFor(host, i)
    .filter((t) => t.start < line.length)
    .map((t) => (t.end > line.length ? { ...t, end: line.length } : t));
  const diags = host.byLine.get(i + 1) ?? [];
  const marks = host.marks.get(i + 1) ?? [];
  const anns = host.annByLine.get(i + 1) ?? [];
  const cuts = new Set<number>([0, line.length]);
  for (const t of tokens) {
    cuts.add(t.start);
    cuts.add(t.end);
  }
  const clamp = (n: number): number => Math.max(0, Math.min(n, line.length));
  for (const m of marks) {
    cuts.add(clamp(m.start));
    cuts.add(clamp(m.end));
  }
  for (const a of anns) {
    cuts.add(clamp(a.start));
    cuts.add(clamp(a.end));
  }
  const ranges = diags.map((d) => {
    const start = d.column - 1;
    const end =
      d.endLine && d.endLine > d.line
        ? line.length
        : Math.max(start + 1, (d.endColumn ?? d.column + 1) - 1);
    cuts.add(clamp(start));
    cuts.add(clamp(end));
    return { d, start, end };
  });
  const points = [...cuts]
    .filter((p) => p >= 0 && p <= line.length)
    .sort((x, y) => x - y);
  return { line, tokens, marks, anns, ranges, points };
}

/** Builds the segments between consecutive cut points of a line. */
function getSegmentList(
  host: CodeViewHost,
  i: number,
  ctx: SegmentContext,
): Seg[] {
  const { line, tokens, marks, anns, ranges, points } = ctx;
  const current = host.hits[host._matchIndex];
  const brs = host.bracketColors ? getBrackets(host) : null;
  const segs: Seg[] = [];
  let t = 0;
  for (let k = 0; k < points.length - 1; k++) {
    const a = points[k]!;
    const b = points[k + 1]!;
    if (b <= a) continue;
    while (t < tokens.length && tokens[t]!.end <= a) t++;
    const tok = tokens[t];
    const inTok = tok && tok.start <= a && tok.end >= b;
    const range = ranges.find((r) => r.start <= a && r.end >= b);
    const mark = marks.filter((m) => m.start <= a && m.end >= b).pop();
    const ann = anns.find((x) => x.start <= a && x.end >= b);
    segs.push({
      text: line.slice(a, b),
      cat: inTok ? tok.category : 'text',
      start: a,
      ...(inTok && tok.modifiers.length ? { mods: tok.modifiers } : {}),
      ...(range ? { diag: range.d } : {}),
      ...(mark
        ? {
            mark:
              mark.kind === 'hit' &&
              current &&
              current.line === i + 1 &&
              current.start === mark.start
                ? 'current'
                : mark.kind,
          }
        : {}),
      ...(ann ? { ann } : {}),
      ...(brs && inTok && tok.category === 'punctuation'
        ? (() => {
            const b = brs.get(`${i}:${a}`);
            return b ? { br: b } : {};
          })()
        : {}),
    });
  }
  return segs;
}

/** Segments for the code view. */
export function getSegments(host: CodeViewHost, i: number): Seg[] {
  const segs = getSegmentList(host, i, resolveSegmentContext(host, i));
  if (computeElidedLines(host, i) > 0) {
    const max = host.elideAt;
    return segs.map((x) =>
      x.cat === 'string' && x.text.length > max
        ? { ...x, text: `${x.text.slice(0, max)}…` }
        : x,
    );
  }
  return segs;
}

/** Callouts sorted by line, numbered in that order (CODEV-A22-F10). */
export function getCalloutList(
  host: CodeViewHost,
): { n: number; line: number; label: string }[] {
  return (host.callouts ?? [])
    .map((c, k) => ({ c, k }))
    .filter(
      ({ c }) =>
        c &&
        Math.floor(Number(c.line)) >= 1 &&
        Math.floor(Number(c.line)) <= host.rawLines.length,
    )
    .sort((a, b) => a.c.line - b.c.line || a.k - b.k)
    .slice(0, 99)
    .map(({ c }, i) => ({
      n: i + 1,
      line: Math.floor(Number(c.line)),
      label: String(c.label ?? '').slice(0, 500),
    }));
}

/** Segments of a line with host inlay hints drawn between them; hints are never part of the text (CODEV-A22-F08). */
export function getSegmentsWithHints(
  host: CodeViewHost,
  i: number,
): (TemplateResult | string | (string | TemplateResult)[])[] {
  const segs = getSegments(host, i);
  const hints = host.showInlayHints
    ? (host.inlayHints ?? [])
        .filter((h) => h && Math.floor(Number(h.line)) === i + 1)
        .slice(0, 50)
        .sort((a, b) => a.column - b.column)
    : [];
  if (!hints.length) return segs.map((x) => renderSeg(host, x));
  const hint = (label: string): TemplateResult =>
    host.announceInlayHints
      ? html`<span
          class="inlay"
          part="inlay"
          role="img"
          aria-label=${label}
          data-hint=${label}
        ></span>`
      : html`<span
          class="inlay"
          part="inlay"
          aria-hidden="true"
          data-hint=${label}
        ></span>`;
  const out: (TemplateResult | string | (string | TemplateResult)[])[] = [];
  let h = 0;
  for (const seg of segs) {
    while (h < hints.length && hints[h]!.column - 1 <= seg.start)
      out.push(hint(String(hints[h++]!.label ?? '').slice(0, 80)));
    out.push(renderSeg(host, seg));
  }
  while (h < hints.length)
    out.push(hint(String(hints[h++]!.label ?? '').slice(0, 80)));
  return out;
}

/** Render seg for the code view. */
export function renderSeg(host: CodeViewHost, s: Seg): SegmentView {
  const body = host.showWhitespace
    ? getWhitespace(host, s.text)
    : renderText(host, s.text);
  const shown =
    (s.cat === 'string' || s.cat === 'comment') && rtlChars.test(s.text)
      ? html`<bdi>${body}</bdi>`
      : body;
  const schema = s.mods?.find((m) => m === 'known' || m === 'unknown');
  let out: SegmentView;
  if (s.diag)
    out = html`<span
      class=${`t-${s.cat} d d-${s.diag.severity}`}
      part=${`token token-${s.cat} squiggle`}
      data-s=${s.start}
      title=${`${s.diag.message}${s.diag.code || s.diag.source ? ` (${[s.diag.code, s.diag.source].filter(Boolean).join(', ')})` : ''}`}
      >${shown}</span
    >`;
  else if (s.cat === 'text') out = shown;
  else if (s.br)
    out = html`<span
      class=${`t-${s.cat} br br-${s.br.depth % 4}${s.br.invalid ? ' br-invalid' : ''}`}
      part=${`token token-${s.cat} bracket`}
      data-s=${s.start}
      data-br=${s.br.id}
      ?data-br-active=${host._brActive === s.br.id}
      >${shown}</span
    >`;
  else
    out = html`<span
      class=${`t-${s.cat}`}
      part=${`token token-${s.cat}`}
      data-s=${s.start}
      data-m=${schema ?? nothing}
      data-mods=${host.inspect && s.mods?.length ? s.mods.join(' ') : nothing}
      >${shown}</span
    >`;
  if (s.ann)
    out = html`<span
      class=${`ann ann-${s.ann.kind}`}
      part="annotation"
      data-annotation
      title=${s.ann.message}
      >${out}</span
    >`;
  if (s.mark)
    out = html`<mark class=${`m-${s.mark}`} part=${`match match-${s.mark}`}
      >${out}</mark
    >`;
  return out;
}

/** Line label for the code view. */
export function getLineLabel(host: CodeViewHost, i: number): number {
  const row = host.diffRows?.[i];
  if (row) return row.newLine ?? row.oldLine ?? i + 1;
  return i + 1 + (Math.floor(Number(host.startLine)) || 1) - 1;
}
