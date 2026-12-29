/** Highlighting at build time (DOCS-A04-F04); nothing of it reaches the browser. */
import { createHash } from 'node:crypto';
import {
  bundledLanguages,
  codeToTokensBase,
  type BundledLanguage,
} from 'shiki';
import { CODE_THEMES, INDEX_THEME, MARKER_COLORS } from './code-themes.js';

const done = new Map<string, Promise<string>>();
const BOLD = 2;

/** The grammar of a language; plain text for one the highlighter does not know. */
export function findGrammar(lang: string): BundledLanguage | 'text' {
  const name = lang === 'cs' ? 'csharp' : lang;
  return Object.hasOwn(bundledLanguages, name)
    ? (name as BundledLanguage)
    : 'text';
}

const escapeText = (text: string): string =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;');

/** The variables of one token: its two colours, and the weight of a keyword. */
function readStyle(color: string | undefined, fontStyle = 0): string {
  const [light, dark] =
    MARKER_COLORS.get(color?.toLowerCase() ?? '') ??
    MARKER_COLORS.get('#000000')!;
  const bold = fontStyle > 0 && fontStyle & BOLD;
  return `--shiki-light:${light};--shiki-dark:${dark}${bold ? ';--shiki-mono-font-weight:bold' : ''}`;
}

/**
 * One line of tokens. Neighbours that look alike share a span, blanks join the
 * span before them, and plain text takes its colour from the block.
 */
function renderLine(
  tokens: readonly {
    content: string;
    color?: string;
    fontStyle?: number;
  }[],
): string {
  const spans: { style: string; text: string }[] = [];
  for (const token of tokens) {
    const last = spans.at(-1);
    const style =
      last && !token.content.trim()
        ? last.style
        : readStyle(token.color, token.fontStyle);
    if (last?.style === style) last.text += token.content;
    else spans.push({ style, text: token.content });
  }
  const plain = readStyle(undefined);
  const inner = spans.map(({ style, text }) =>
    style === plain
      ? escapeText(text)
      : `<span style="${style}">${escapeText(text)}</span>`,
  );
  return `<span class="line">${inner.join('')}</span>`;
}

/** The block of a piece of code, read once for every colour scheme. */
async function render(code: string, grammar: BundledLanguage | 'text') {
  const lines = await codeToTokensBase(code, {
    lang: grammar,
    theme: INDEX_THEME,
  });
  const style = (['light', 'dark'] as const)
    .map((name) => {
      const colors = CODE_THEMES[name].colors!;
      return `--shiki-${name}:${colors['editor.foreground']};--shiki-${name}-bg:${colors['editor.background']}`;
    })
    .join(';');
  return `<pre class="shiki astro-code" style="${style}" tabindex="0"><code>${lines.map(renderLine).join('\n')}</code></pre>`;
}

/** The markup of a piece of code; identical code is highlighted once. */
export function highlight(code: string, lang: string): Promise<string> {
  const grammar = findGrammar(lang);
  const key = createHash('sha256').update(`${grammar}\n${code}`).digest('hex');
  let html = done.get(key);
  if (!html) {
    html = render(code, grammar);
    done.set(key, html);
  }
  return html;
}
