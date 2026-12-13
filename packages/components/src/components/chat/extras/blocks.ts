/** Block-level memoization (CHAT-A04-F03): re-parse only the last, still-growing block. */
const fence = /^ {0,3}(```|~~~)/;
const listItem = /^ {0,3}(?:[-+*]|\d{1,9}[.)])\s/;
const refDefinition = /^ {0,3}\[[^\]\n]+\]:\s*\S/m;

/** Splits markdown into top-level blocks at blank lines outside fenced code and outside lists. */
export function splitBlocks(text: string): string[] {
  // A reference-style definition can change how earlier blocks parse: keep one block.
  if (refDefinition.test(text)) return text ? [text] : [];
  const lines = text.split('\n');
  const blocks: string[] = [];
  let current: string[] = [];
  let open = '';
  let inList = false;
  let pendingBlank = 0;
  const flush = () => {
    if (current.length) blocks.push(current.join('\n'));
    current = [];
    inList = false;
  };
  for (const line of lines) {
    const f = fence.exec(line);
    if (open) {
      current.push(line);
      if (f && f[1] === open && line.trim() === open) open = '';
      continue;
    }
    if (line.trim() === '') {
      pendingBlank += 1;
      continue;
    }
    // After a blank line a list keeps going when the next line is another item or is indented (loose list).
    const continues = inList && (listItem.test(line) || /^\s{2,}\S/.test(line));
    if (pendingBlank && !continues) flush();
    else if (pendingBlank) current.push(...Array<string>(pendingBlank).fill(''));
    pendingBlank = 0;
    if (!current.length && listItem.test(line)) inList = true;
    current.push(line);
    if (f) open = f[1]!;
  }
  flush();
  return blocks;
}

export interface BlockEntry<T> {
  source: string;
  value: T;
}

/**
 * Memoizes `parse` per top-level block. Blocks that are unchanged keep their value (and so their
 * DOM nodes); an append-only stream re-parses at most the last block, a replace falls back to
 * re-parsing from the first changed block, with identical output to a full parse.
 */
export function createBlockMemo<T>(parse: (source: string) => T) {
  let entries: BlockEntry<T>[] = [];
  const stats = { parsed: 0, reused: 0 };
  return {
    update(text: string): readonly BlockEntry<T>[] {
      const blocks = splitBlocks(text);
      const next: BlockEntry<T>[] = [];
      let reuse = true;
      blocks.forEach((source, i) => {
        const old = entries[i];
        if (reuse && old && old.source === source) {
          next.push(old);
          stats.reused += 1;
          return;
        }
        // Past the first change every later block is re-parsed, as a block may have changed type.
        reuse = false;
        next.push({ source, value: parse(source) });
        stats.parsed += 1;
      });
      entries = next;
      return next;
    },
    reset(): void {
      entries = [];
    },
    /** Counts since creation; `war-chat-render-lag` consumers read parse effort from here. */
    get stats(): Readonly<{ parsed: number; reused: number }> {
      return stats;
    },
  };
}
