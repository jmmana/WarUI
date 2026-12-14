import { html, nothing, type TemplateResult } from 'lit';
import type { ChatMessage, ChatPart } from './chat-core.js';

/**
 * What a renderer may return. Strings are shown as text (never parsed as HTML), `html` templates
 * are escaped by lit, and a `Node` is inserted as is. `null`/`undefined` falls back to the default
 * rendering. There is deliberately no way to return raw HTML strings (CHAT-A01-F08).
 */
export type WarChatRenderResult =
  TemplateResult | string | Node | null | undefined;

export type CustomPart = Extract<ChatPart, { type: 'custom' }>;
export type ToolPart = Extract<ChatPart, { type: 'tool' }>;

export interface WarChatPartRenderContext {
  message: ChatMessage;
  part: CustomPart;
  index: number;
  /** True while the message is still streaming: render a partial `data` safely. */
  streaming: boolean;
}
/** CHAT-A01-F08: renders `custom` parts whose `kind` matches the key (`data` chunk `partType`). */
export type WarChatPartRenderer = (
  context: WarChatPartRenderContext,
) => WarChatRenderResult;

export interface WarChatBlockRenderContext {
  /** Info string of the fenced block, for example `chart` in a fence opened with three backticks and `chart`. */
  lang: string;
  code: string;
  streaming: boolean;
}
/** CHAT-A04-F11: replaces a fenced code block whose language matches the key (charts, tables). */
export type WarChatBlockRenderer = (
  context: WarChatBlockRenderContext,
) => WarChatRenderResult;

export interface WarChatToolRenderContext {
  message: ChatMessage;
  part: ToolPart;
  index: number;
  streaming: boolean;
}
/** CHAT-A07-F07: renders the result card of a tool, matched by tool name. */
export type WarChatToolRenderer = (
  context: WarChatToolRenderContext,
) => WarChatRenderResult;

export type WarChatRenderers<T> = Record<string, T>;

/**
 * Runs one renderer. Own keys only (so `constructor` or `__proto__` never match), a throwing
 * renderer is isolated and reported through `onError`, and the result is normalized to a
 * template; `null` means "use the default".
 */
export function runRenderer<C>(
  map: WarChatRenderers<(context: C) => WarChatRenderResult> | undefined,
  key: string,
  context: C,
  onError?: (key: string, error: unknown) => void,
): TemplateResult | null {
  if (!map || !Object.prototype.hasOwnProperty.call(map, key)) return null;
  const render = map[key];
  if (typeof render !== 'function') return null;
  try {
    const out = render(context);
    if (out === null || out === undefined) return null;
    return html`${out}`;
  } catch (error) {
    onError?.(key, error);
    return null;
  }
}

export { nothing };
