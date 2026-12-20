/** Pluggable math renderer (CHAT-A04-F08): the host supplies KaTeX or MathJax; the default shows the source. */
export type ChatMathRenderer = (source: string, display: boolean) => string | Node;

let mathRenderer: ChatMathRenderer | null = null;

export function registerChatMath(renderer: ChatMathRenderer | null): void {
  mathRenderer = renderer;
}

export function renderChatMath(source: string, display = false): string | Node {
  return mathRenderer ? mathRenderer(source, display) : source;
}


/** Pluggable syntax highlighter (CHAT-A04-F05): returns safe text nodes per line, never HTML strings. */
export type ChatHighlighter = (
  code: string,
  language: string,
) => Array<{ text: string; token?: string }> | null;

let highlighter: ChatHighlighter | null = null;

export function registerChatHighlighter(h: ChatHighlighter | null): void {
  highlighter = h;
}

export function highlightChatCode(code: string, language: string) {
  return highlighter?.(code, language) ?? [{ text: code }];
}
