/** Highlighting at build time (DOCS-A04-F04); nothing of it reaches the browser. */
import { createHash } from 'node:crypto';
import { bundledLanguages, codeToHtml } from 'shiki';
import { CODE_THEMES } from './code-themes.js';

const done = new Map<string, Promise<string>>();

/** The grammar of a language; plain text for one the highlighter does not know. */
export function findGrammar(lang: string): string {
  const name = lang === 'cs' ? 'csharp' : lang;
  return Object.hasOwn(bundledLanguages, name) ? name : 'text';
}

/** The markup of a piece of code; identical code is highlighted once. */
export function highlight(code: string, lang: string): Promise<string> {
  const grammar = findGrammar(lang);
  const key = createHash('sha256').update(`${grammar}\n${code}`).digest('hex');
  let html = done.get(key);
  if (!html) {
    html = codeToHtml(code, {
      lang: grammar,
      themes: CODE_THEMES,
      defaultColor: false,
      transformers: [
        {
          pre(node) {
            this.addClassToHast(node, 'astro-code');
          },
        },
      ],
    });
    done.set(key, html);
  }
  return html;
}
