import type * as codeView from '@warlockcode/warui-core/code-view';
import type { LineTokens } from './code-editor-tokens-types.js';

/** What one line gave the last time it was tokenized. */
interface Entry {
  line: string;
  before: string;
  after: string;
  tokens: codeView.CodeToken[];
}

/**
 * A tokenizer that only reads again the lines that changed, or whose start
 * state changed, and never reads past the last line asked for.
 */
export function createTokenizer(
  language: codeView.LanguageDefinition,
): (lines: readonly string[], end: number) => LineTokens {
  const entries: Entry[] = [];
  const out: codeView.CodeToken[][] = [];
  return (lines, end) => {
    let state = '';
    for (let i = 0; i < end; i++) {
      const line = lines[i]!;
      let entry = entries[i];
      if (!entry || entry.line !== line || entry.before !== state) {
        const result = language.tokenizeLine(line, state);
        entry = {
          line,
          before: state,
          after: result.state,
          tokens: result.tokens,
        };
        entries[i] = entry;
      }
      out[i] = entry.tokens;
      state = entry.after;
    }
    return out;
  };
}
