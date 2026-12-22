/** Turns a list or a provider into the suggestions for the caret. */
import { getBridge } from './code-editor-shared.js';
import type { CodeEditorHost } from './code-editor-bridge.js';
import { getLineColumn } from './code-editor-position.js';
import type {
  WarCodeCompletion,
  WarCodeCompletionContext,
} from './code-editor-types.js';

/** Most suggestions shown at once. */
const LIMIT = 100;

/** The caret as a completion provider sees it. */
export function getContext(
  host: CodeEditorHost,
  signal: AbortSignal,
): WarCodeCompletionContext {
  const { text, end } = getBridge(host).state();
  const at = getLineColumn(text, end);
  const before = text.slice(end - at.column, end);
  return {
    text,
    offset: end,
    line: at.line + 1,
    column: at.column + 1,
    word: /[\p{L}\p{N}_$]*$/u.exec(before)![0],
    before,
    signal,
  };
}

/** Entries of a fixed list that match the word: starts first, then contains. */
function getMatching(
  list: readonly WarCodeCompletion[],
  word: string,
): WarCodeCompletion[] {
  const needle = word.toLowerCase();
  const starts: WarCodeCompletion[] = [];
  const contains: WarCodeCompletion[] = [];
  for (const item of list) {
    const label = item.label.toLowerCase();
    if (label === needle) continue;
    if (label.startsWith(needle)) starts.push(item);
    else if (label.includes(needle)) contains.push(item);
  }
  return [...starts, ...contains];
}

/** The suggestions of the list or of the provider of the application. */
export async function loadItems(
  host: CodeEditorHost,
  context: WarCodeCompletionContext,
): Promise<WarCodeCompletion[]> {
  const source = host.completions;
  if (!source) return [];
  const items =
    typeof source === 'function'
      ? await source(context)
      : getMatching(source, context.word);
  return Array.from(items ?? [])
    .filter((item) => typeof item?.label === 'string')
    .slice(0, LIMIT);
}
