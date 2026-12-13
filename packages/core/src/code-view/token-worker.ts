/**
 * Off-main-thread tokenization (CODEV-A20-F04). `tokenizeInWorker` posts the text to a module worker
 * loaded from a URL (never a blob, never eval, so it works under a strict CSP) and returns the same
 * tokens the main thread would produce. `handleTokenizeMessage` is the worker side.
 */
import { resolveLanguage, tokenizeLines, splitLines, loadLanguage } from './registry.js';
import type { CodeToken } from './tokens.js';

export interface TokenizeRequest {
  id: number;
  text: string;
  language: string;
  dialect?: string;
}
export interface TokenizeResponse {
  id: number;
  lines?: CodeToken[][];
  states?: string[];
  error?: string;
}

/** Worker side: pure function from request to response. */
export async function handleTokenizeMessage(req: TokenizeRequest): Promise<TokenizeResponse> {
  try {
    await loadLanguage(req.language);
    const def = resolveLanguage(req.language, req.dialect);
    const r = tokenizeLines(splitLines(req.text), def);
    return { id: req.id, lines: r.lines, states: r.states };
  } catch (e) {
    return { id: req.id, error: e instanceof Error ? e.message : 'tokenize failed' };
  }
}

export interface WorkerLike {
  postMessage(message: unknown): void;
  addEventListener(type: 'message', fn: (e: { data: TokenizeResponse }) => void): void;
  addEventListener(type: 'error', fn: (e: unknown) => void): void;
  removeEventListener(type: string, fn: (e: never) => void): void;
  terminate(): void;
}

let counter = 0;

/** Sends one request and resolves with its response; rejects after `timeoutMs`. */
export function tokenizeInWorker(
  worker: WorkerLike,
  text: string,
  language: string,
  dialect?: string,
  timeoutMs = 15_000,
): Promise<{ lines: CodeToken[][]; states: string[] }> {
  const id = ++counter;
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      cleanup();
      reject(new Error('worker timed out'));
    }, timeoutMs);
    const onMessage = (e: { data: TokenizeResponse }): void => {
      if (e.data.id !== id) return;
      cleanup();
      if (e.data.lines && e.data.states) resolve({ lines: e.data.lines, states: e.data.states });
      else reject(new Error(e.data.error ?? 'worker failed'));
    };
    const onError = (): void => {
      cleanup();
      reject(new Error('worker error'));
    };
    const cleanup = (): void => {
      clearTimeout(timer);
      worker.removeEventListener('message', onMessage);
      worker.removeEventListener('error', onError);
    };
    worker.addEventListener('message', onMessage);
    worker.addEventListener('error', onError);
    worker.postMessage({ id, text, language, ...(dialect ? { dialect } : {}) } satisfies TokenizeRequest);
  });
}
