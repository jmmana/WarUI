import type { CodeViewHost } from './code-view-host.js';
import type { WarCodeViewFormatDetail } from './code-view-types.js';
import {
  applyPluginHighlight,
  getLineTokens,
  getSqlOptions,
  isWorkerWanted,
  loadWorkerTokens,
} from './code-view-tokens.js';
import { applyValidationSchedule } from './code-view-validation.js';
import type * as codeView from '@warlockcode/warui-core/code-view';
import {
  dedent,
  findMatches,
  occurrenceCategory,
  getOccurrenceKey,
  parseLineRanges,
  searchLines,
  splitLines,
  trimBlankLines,
} from './code-view-constants.js';
import { getEngine } from './code-view-engine.js';

/** Rebuild marks for the code view. */
export function updateMarks(host: CodeViewHost): void {
  const lines = host.rawLines;
  const outcome = host._query
    ? searchLines(lines, host._query, host.findOpts, host.tokenCache.lines)
    : { matches: [] as codeView.SearchMatch[], error: undefined };
  host.hits = outcome.matches;
  host.searchErr = outcome.error;
  if (host._matchIndex >= host.hits.length)
    host._matchIndex = host.hits.length ? 0 : -1;
  const marks = new Map<
    number,
    { start: number; end: number; kind: 'hit' | 'term' | 'xhl' | 'occ' }[]
  >();
  const add = (
    list: readonly codeView.SearchMatch[],
    kind: 'hit' | 'term' | 'xhl' | 'occ',
  ): void => {
    for (const m of list) {
      const arr = marks.get(m.line) ?? [];
      arr.push({ start: m.start, end: m.end, kind });
      marks.set(m.line, arr);
    }
  };
  for (const term of (host.searchTerms ?? []).slice(0, 50))
    add(findMatches(lines, String(term), { wholeWord: true }), 'term');
  if (host.highlightTerm)
    add(findMatches(lines, host.highlightTerm, { wholeWord: true }), 'xhl');
  if (host.occurrenceHighlight && host._occ) {
    const occ: codeView.SearchMatch[] = [];
    host.tokenCache.lines.forEach((toks, li) => {
      for (const t of toks)
        if (occurrenceCategory.test(t.category)) {
          const text = lines[li]?.slice(t.start, t.end) ?? '';
          if (getOccurrenceKey(text) === host._occ)
            occ.push({ line: li + 1, start: t.start, end: t.end });
        }
    });
    add(occ, 'occ');
  }
  add(host.hits, 'hit');
  host.marks = marks;
  host._rev++;
}

/** True when two texts have the same tokens apart from spacing and letter case (CODEV-A24-F09). */
export function hasSameTokens(
  host: CodeViewHost,
  a: string,
  b: string,
): boolean {
  const opts = { language: host.langDef.id, dialect: host.dialect };
  const seq = (t: string): string[] =>
    getEngine(host)!
      .tokenize(t, opts)
      .map((k) => t.slice(k.start, k.end).trim().toLowerCase())
      .filter((x) => x !== '');
  const x = seq(a);
  const y = seq(b);
  return x.length === y.length && x.every((v, i) => v === y[i]);
}

/** Parse marks for the code view. */
export function parseMarks(host: CodeViewHost): Map<number, string> {
  const out = new Map<number, string>();
  const raw = host.lineMarks;
  if (!raw) return out;
  const n = host.rawLines.length;
  const entries: [string, unknown][] = [];
  if (typeof raw === 'string') {
    for (const part of raw.split(/[;\s]+/)) {
      const m = /^(focus|added|removed|warning)[:=](.+)$/.exec(part);
      if (m) entries.push([m[1]!, m[2]]);
    }
  } else if (typeof raw === 'object') entries.push(...Object.entries(raw));
  for (const [kind, value] of entries) {
    if (!/^(focus|added|removed|warning)$/.test(kind)) continue;
    for (const r of parseLineRanges(value as string, n)) out.set(r, kind);
  }
  return out;
}

/** Reads the source text, applies dedent and trim and cuts it to `max-length`. */
function resolveModelText(host: CodeViewHost): string {
  let text =
    typeof host.code === 'string' ? host.code : String(host.code ?? '');
  if (!text && host._child) text = host._child;
  if (host.dedent) text = dedent(text);
  if (host.trimBlankLines) text = trimBlankLines(text);
  const cap = Math.max(1000, host.maxLength || 500_000);
  const before = host.truncatedFrom;
  if (text.length > cap) {
    host.truncatedFrom = text.length;
    text = text.slice(0, cap);
    const cut = text.lastIndexOf('\n');
    if (cut > cap * 0.5) text = text.slice(0, cut);
  } else host.truncatedFrom = 0;
  if (host.truncatedFrom && host.truncatedFrom !== before)
    queueMicrotask(() =>
      host.emit('code-view-truncated', {
        length: host.truncatedFrom,
        shown: text.length,
      }),
    );
  return text;
}

/** Detects the language of the text when `language` is auto and lets the page cancel the result. */
function applyLanguageDetect(host: CodeViewHost, text: string): void {
  const engine = getEngine(host);
  if (
    engine &&
    host.language === 'auto' &&
    !host.streaming &&
    text !== host.detectedFor
  ) {
    host.detectedFor = text;
    const d = engine.detectLanguage(text);
    const apply = host.emit(
      'code-view-language-detect',
      { language: d.language, dialect: d.dialect, confidence: d.confidence },
      { cancelable: true },
    );
    if (apply) host.autoDef = engine.resolveLanguage(d.language, d.dialect);
    host.langDef = host.autoDef;
  }
}

/** Detects the language, formats SQL when asked and emits the format change; returns the text to show. */
function applyModelFormat(host: CodeViewHost, source: string): string {
  let text = source;
  // Formatting waits for the end of the stream.
  let isFormattedNow = false;
  let result: WarCodeViewFormatDetail = { formatted: false, ok: true };
  applyLanguageDetect(host, text);
  const original = text;
  const engine = getEngine(host);
  host.fmtDiffInfo = null;
  // A server formatted this code before the engine failed to load here: keep its lines.
  if (!engine)
    return host.serverText?.code === host.code ? host.serverText.text : text;
  if (
    (host.formatted || host.formatDiff) &&
    !host.streaming &&
    !host.isAutoFormatOff &&
    host.langDef.family === 'sql'
  ) {
    const r = engine.tryFormatSql(text, getSqlOptions(host));
    result = {
      formatted: true,
      ok: r.ok,
      ...(r.reason ? { reason: r.reason } : {}),
    };
    if (r.ok) {
      text = r.text;
      isFormattedNow = true;
      if (host.formatDiff)
        host.fmtDiffInfo = {
          original,
          unchanged: hasSameTokens(host, original, text),
        };
    }
  } else if (host.formatted && !host.streaming && !host.isAutoFormatOff) {
    result = { formatted: true, ok: false, reason: 'not-sql' };
  }
  void isFormattedNow;
  const changedFormat =
    result.formatted !== host.formatResult.formatted ||
    result.ok !== host.formatResult.ok ||
    result.reason !== host.formatResult.reason;
  host.formatResult = result;
  if (changedFormat && (result.formatted || host.formatToggle))
    queueMicrotask(() =>
      host.emit<WarCodeViewFormatDetail>('code-view-format-change', result),
    );
  return text;
}

/** Splits the text into lines, applies the diff against `compare-to` and the `max-lines` cap. */
function resolveModelLines(host: CodeViewHost, text: string): string[] {
  let lines = splitLines(text);
  host.diffRows = undefined;
  const base = host.fmtDiffInfo ? host.fmtDiffInfo.original : host.compareTo;
  const engine = getEngine(host);
  if (engine && typeof base === 'string') {
    const rows = engine.diffLines(base, text, {
      ignoreWhitespace: /whitespace/.test(host.diffIgnore),
      ignoreCase: /case/.test(host.diffIgnore),
    });
    host.diffRows = rows;
    lines = rows.map((r) => r.text);
  }
  host.hiddenLines = 0;
  if (host.maxLines > 0 && lines.length > host.maxLines) {
    host.hiddenLines = lines.length - host.maxLines;
    lines = lines.slice(0, host.maxLines);
    if (host.diffRows) host.diffRows = host.diffRows.slice(0, host.maxLines);
  }
  return lines;
}

/** Stores the lines and rebuilds the token cache, reusing the unchanged head when possible. */
function applyModelTokens(
  host: CodeViewHost,
  text: string,
  lines: string[],
): void {
  const key = `${host.langDef.id}|${host.highlighter ? 'h' : ''}|${host.diffRows ? 'd' : ''}`;
  let from = 0;
  if (key === host.lineKey && !host.highlighter) {
    const old = host.rawLines;
    const max = Math.min(old.length, lines.length);
    while (from < max && old[from] === lines[from]) from++;
    // The line before an edit may continue (open string), so resume from its start.
    from = Math.max(0, Math.min(from, host.tokenCache.lines.length));
  }
  host.lineKey = key;
  host.visible = text;
  host.rawLines = lines;
  host.lineStarts = [];
  for (let off = 0, i = 0; i < lines.length; i++) {
    host.lineStarts.push(off);
    off += lines[i]!.length;
    if (text[off] === '\r' && text[off + 1] === '\n') off += 2;
    else if (text[off] === '\n' || text[off] === '\r') off += 1;
  }
  if (host._vEnd > lines.length) host._vEnd = Math.max(200, lines.length);
  if (getEngine(host) && isWorkerWanted(host, text)) {
    host.tokenCache = { lines: lines.map(() => []), states: [''] };
    loadWorkerTokens(host, text, ++host.workerRun);
  } else {
    host.workerRun++;
    host.tokenCache = host.highlighter
      ? applyPluginHighlight(host, text, lines)
      : getLineTokens(host, lines, from);
    // Long documents keep their tokens in typed arrays (CODEV-A20-F07).
    const engine = getEngine(host);
    if (engine && lines.length >= 1000 && !host.streaming) {
      const store = engine.TokenStore.from(host.tokenCache.lines);
      host.tokenCache = {
        lines: store.asArray(),
        states: host.tokenCache.states,
      };
    }
  }
}

/** Rebuild model for the code view. */
export function updateModel(
  host: CodeViewHost,
  streamJustEnded: boolean,
): void {
  const text = applyModelFormat(host, resolveModelText(host));
  applyModelTokens(host, text, resolveModelLines(host, text));
  void streamJustEnded;
  host._rev++;

  if (host.visible !== host.lastValidated) applyValidationSchedule(host);
}
