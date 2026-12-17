import { stripInvisible } from './code-view-constants.js';
import {
  getHighlightedHtml,
  setCode,
  applyEmptyCode,
  getText,
  getLines,
  getLine,
} from './code-view-content.js';
import {
  handleCopy,
  handleCopySelectedLines,
  handleCopyImage,
  handleCopyText,
  handleDownload,
} from './code-view-copy.js';
import { getCodeViewHost } from './code-view-host.js';
import {
  applyStreamChunk,
  applyStreamFlush,
  closeStream,
  loadStream,
  applyStreamStop,
} from './code-view-streaming.js';
import { getTokens } from './code-view-tokens.js';
import type { CodeToken, WarCodeViewCopySource } from './code-view-types.js';
import { CodeViewStateBase } from './code-view-base-state.js';

/** Exposes the text, streaming, copy and download methods of the code view. */
export class CodeViewTextApiBase extends CodeViewStateBase {
  /** Tokens per line of the visible text. */
  getTokens(): readonly (readonly CodeToken[])[] {
    return getTokens(getCodeViewHost(this));
  }

  /** Appends streamed text; rendering is batched per frame (CODEV-A18-F01, A18-F05). */
  append(text: string): void {
    return applyStreamChunk(getCodeViewHost(this), text);
  }

  /** Renders buffered text now. */
  flush(): void {
    return applyStreamFlush(getCodeViewHost(this));
  }

  /** Ends the stream; formatting and validation run now (CODEV-A18-F08). */
  endStream(options: { status?: 'complete' | 'error' | 'aborted' } = {}): void {
    return closeStream(getCodeViewHost(this), options);
  }

  /**
   * Reads a stream of text (async iterable or ReadableStream of strings or bytes) into the viewer
   * (CODEV-A18-F10). Resolves with how the stream ended; failures never throw.
   */
  async streamFrom(
    source:
      AsyncIterable<string | Uint8Array> | ReadableStream<string | Uint8Array>,
    options: { signal?: AbortSignal; reset?: boolean } = {},
  ): Promise<'complete' | 'error' | 'aborted'> {
    return loadStream(getCodeViewHost(this), source, options);
  }

  /** Stops a stream started with `streamFrom`; the text so far stays and is marked as incomplete. */
  stopStream(): void {
    return applyStreamStop(getCodeViewHost(this));
  }

  /** Copies the text chosen by `copy-source` to the clipboard. Resolves `false` when blocked or failed. */
  async copy(
    options: { lines?: readonly [number, number] } = {},
  ): Promise<boolean> {
    return handleCopy(getCodeViewHost(this), options);
  }

  /**
   * Markup for the clipboard: every text is escaped and the colours are read from the rendered
   * tokens, so the theme in use is what gets pasted. The markup is a string for the clipboard and is
   * never parsed into the page (CODEV-A15-F11).
   */
  highlightedHtml(): string {
    return getHighlightedHtml(getCodeViewHost(this));
  }

  /** The shown lines from `a` to `b` (1-based, inclusive), joined with line feeds. */
  private getLinesText([a, b]: readonly [number, number]): string {
    const host = getCodeViewHost(this);
    const lo = Math.max(1, Math.min(a, b));
    const hi = Math.min(host.rawLines.length, Math.max(a, b));
    return stripInvisible(host.rawLines.slice(lo - 1, hi).join('\n'));
  }

  /** Selected line range (1-based), or null; set by clicking line numbers with `line-select`. */
  get selectedLines(): readonly [number, number] | null {
    const host = getCodeViewHost(this);
    return host._sel;
  }

  /** Copies the lines selected in the gutter. */
  copySelectedLines(): Promise<boolean> {
    return handleCopySelectedLines(getCodeViewHost(this));
  }

  /**
   * Draws the visible code to a PNG with the current theme and copies it (or downloads it when the
   * clipboard cannot take images). The drawing module loads on first use; nothing is requested from the network.
   */
  async copyImage(
    options: { padding?: number; scale?: number; download?: boolean } = {},
  ): Promise<'copied' | 'downloaded' | 'unavailable'> {
    return handleCopyImage(getCodeViewHost(this), options);
  }

  /** Text that `copy()` would write for a source; hidden and bidirectional characters are never copied. */
  copyText(
    source: WarCodeViewCopySource = getCodeViewHost(this).copySource,
  ): string {
    return handleCopyText(getCodeViewHost(this), source);
  }

  /** Offers the visible text as a file; returns the file name used (CODEV-A15-F09). */
  download(): string | null {
    return handleDownload(getCodeViewHost(this));
  }

  /** Replaces the text. */
  setCode(text: string): void {
    return setCode(getCodeViewHost(this), text);
  }

  /** Empties the viewer. */
  clear(): void {
    return applyEmptyCode(getCodeViewHost(this));
  }

  /** The text that is shown (after dedent, formatting and truncation). */
  getText(): string {
    return getText(getCodeViewHost(this));
  }

  getLines(): readonly string[] {
    return getLines(getCodeViewHost(this));
  }

  /** A shown line (1-based) or `undefined`. */
  getLine(n: number): string | undefined {
    return getLine(getCodeViewHost(this), n);
  }
}
