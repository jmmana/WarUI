import type {
  CodeToken,
  FormatSqlOptions,
  LineTokens,
  TokenOverlay,
} from './code-view-types.js';
import type { CodeViewHost } from './code-view-host.js';
import { sanitizeTokens } from './code-view-constants.js';
import { getEngine } from './code-view-engine.js';
import type * as codeView from '@warlockcode/warui-core/code-view';
import { updateModel } from './code-view-model.js';

/** Tokens per line of the visible text. */
export function getTokens(
  host: CodeViewHost,
): readonly (readonly CodeToken[])[] {
  return host.tokenCache.lines;
}

/** Sql options for the code view. */
export function getSqlOptions(host: CodeViewHost): FormatSqlOptions {
  return {
    language: host.langDef.id,
    dialect: host.dialect || undefined,
    ...host.formatOptions,
  };
}

/** Loads a language module registered as lazy (JavaScript, YAML, ...) the first time it is used (CODEV-A25). */
export function loadLazyLanguage(host: CodeViewHost): void {
  const name = host.language;
  const engine = getEngine(host);
  if (!engine || !name || name === 'auto' || engine.getLanguage(name)) return;
  if (!engine.isLanguageKnown(name)) return;
  void engine.loadLanguage(name).then((def) => {
    if (!def || host.language !== name || !host.isConnected) return;
    host.langDef = engine.resolveLanguage(host.language, host.dialect);
    updateModel(host, false);
    host.requestUpdate();
  });
}

/** Worker wanted for the code view. */
export function isWorkerWanted(host: CodeViewHost, text: string): boolean {
  if (
    host.worker === 'off' ||
    !host.worker ||
    host.highlighter ||
    host.streaming
  )
    return false;
  if (!host.workerUrl && !host.workerFactory) return false;
  return (
    host.worker === 'on' || text.length >= (host.workerThreshold || 200_000)
  );
}

/** Tokens of the lines; every line is plain until the engine arrives. */
export function getLineTokens(
  host: CodeViewHost,
  lines: string[],
  from = 0,
): LineTokens {
  const engine = getEngine(host);
  return engine
    ? engine.tokenizeLines(lines, host.langDef, host.tokenCache, from)
    : { lines: lines.map(() => []), states: [''] };
}

/** Run worker for the code view. */
export function loadWorkerTokens(
  host: CodeViewHost,
  text: string,
  run: number,
): void {
  try {
    if (/^(?:blob|data|javascript):/i.test(host.workerUrl))
      throw new Error(
        'The worker must be loaded from a URL, not from blob, data or javascript',
      );
    host.workerInstance ??= host.workerFactory
      ? host.workerFactory(host.workerUrl)
      : (new Worker(host.workerUrl, {
          type: 'module',
        }) as unknown as codeView.WorkerLike);
  } catch (error) {
    handleWorkerFailure(host, text, run, error);
    return;
  }
  void getEngine(host)!
    .tokenizeInWorker(
      host.workerInstance,
      text,
      host.langDef.id,
      host.dialect || undefined,
    )
    .then((r) => {
      if (run !== host.workerRun) return;
      host.tokenCache = r;
      host._rev++;
      host.emit('code-view-tokens-ready', {
        source: 'worker',
        lines: r.lines.length,
      });
    })
    .catch((error: unknown) => handleWorkerFailure(host, text, run, error));
}

/** The main thread tokenizes when the worker cannot: the text is always highlighted. */
export function handleWorkerFailure(
  host: CodeViewHost,
  text: string,
  run: number,
  error: unknown,
): void {
  if (run !== host.workerRun) return;
  host.workerInstance?.terminate();
  host.workerInstance = null;
  host.tokenCache = getLineTokens(host, host.rawLines);
  host._rev++;
  host.emit('code-view-render-error', { source: 'worker', error });
  void text;
}

/** Highlight with plugin for the code view. */
export function applyPluginHighlight(
  host: CodeViewHost,
  text: string,
  lines: string[],
): LineTokens {
  const fallback = (): LineTokens => getLineTokens(host, lines);
  try {
    const raw = host.highlighter!(text, {
      language: host.langDef.id,
      dialect: host.dialect,
    });
    if (raw === null || raw === undefined) return fallback();
    const tokens = sanitizeTokens(raw, text.length);
    const out: LineTokens = { lines: lines.map(() => []), states: [] };
    let offset = 0;
    let t = 0;
    lines.forEach((line, i) => {
      const end = offset + line.length;
      while (t < tokens.length && tokens[t]!.end <= offset) t++;
      for (let k = t; k < tokens.length && tokens[k]!.start < end; k++) {
        const tok = tokens[k]!;
        out.lines[i]!.push({
          ...tok,
          start: Math.max(tok.start, offset) - offset,
          end: Math.min(tok.end, end) - offset,
        });
      }
      // Skip the line break (1 or 2 characters) using the original text.
      offset = end;
      if (text[offset] === '\r' && text[offset + 1] === '\n') offset += 2;
      else if (text[offset] === '\n' || text[offset] === '\r') offset += 1;
    });
    return out;
  } catch (error) {
    queueMicrotask(() =>
      host.emit('code-view-render-error', { source: 'highlighter', error }),
    );
    return fallback();
  }
}

/** Tokens for for the code view. */
export function getTokensFor(
  host: CodeViewHost,
  i: number,
): readonly CodeToken[] {
  const base = host.tokenCache.lines[i] ?? [];
  const extra: TokenOverlay[] = [...(host.overlays ?? [])];
  const engine = getEngine(host);
  if (!engine) return base;
  if (host.schema && !host.diffRows) extra.push(...getSchemaOverlays(host));
  if ((host.embeddedLanguages?.length || host.embeddedSql) && !host.diffRows)
    extra.push(...host.getEmbeddedOverlays());
  if (!extra.length || host.diffRows) return base;
  const a = host.lineStarts[i] ?? 0;
  const len = host.rawLines[i]?.length ?? 0;
  const local = extra
    .filter((o) => o.end > a && o.start < a + len)
    .map((o) => ({ ...o, start: o.start - a, end: o.end - a }));
  return local.length ? engine.applyOverlays(base, local, len) : base;
}

/** Pairs brackets across the whole text; strings and comments are not punctuation tokens, so they are ignored (CODEV-A03-F15). */
export function getBrackets(
  host: CodeViewHost,
): Map<string, { depth: number; invalid: boolean; id: number }> {
  const key = `${host._rev}|${host.visible.length}|${host.langDef.id}`;
  if (key === host.brKey) return host.brMap;
  host.brKey = key;
  const map = new Map<
    string,
    { depth: number; invalid: boolean; id: number }
  >();
  const stack: { ch: string; at: string; id: number }[] = [];
  const pairs: Record<string, string> = { ')': '(', ']': '[' };
  let id = 0;
  host.tokenCache.lines.forEach((toks, li) => {
    const line = host.rawLines[li] ?? '';
    for (const t of toks) {
      if (t.category !== 'punctuation' || t.end - t.start !== 1) continue;
      const ch = line[t.start]!;
      const at = `${li}:${t.start}`;
      if (ch === '(' || ch === '[') {
        const mine = id++;
        stack.push({ ch, at, id: mine });
        map.set(at, { depth: stack.length - 1, invalid: true, id: mine });
      } else if (ch === ')' || ch === ']') {
        const top = stack[stack.length - 1];
        if (top && top.ch === pairs[ch]) {
          stack.pop();
          map.set(at, { depth: stack.length, invalid: false, id: top.id });
          map.set(top.at, {
            depth: stack.length,
            invalid: false,
            id: top.id,
          });
        } else map.set(at, { depth: 0, invalid: true, id: id++ });
      }
    }
  });
  host.brMap = map;
  return map;
}

/** Schema overlays for the code view. */
export function getSchemaOverlays(host: CodeViewHost): TokenOverlay[] {
  const key = `${host._rev}|${host.langDef.id}`;
  const engine = getEngine(host);
  if (engine && key !== host.schemaKey) {
    host.schemaKey = key;
    try {
      const found = engine.classifyWithSchema(host.visible, host.schema!, {
        language: host.langDef.id,
        dialect: host.dialect,
      });
      host.schemaCache = found.map((i) => ({
        start: i.start,
        end: i.end,
        modifiers: [i.status],
      }));
    } catch {
      host.schemaCache = [];
    }
  }
  return host.schemaCache;
}
