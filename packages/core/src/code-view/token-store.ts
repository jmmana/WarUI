/**
 * Compact token storage (CODEV-A20-F07): per line offsets plus typed arrays of start, end and a packed
 * category/modifier id. A token costs 12 bytes instead of an object, an array and strings.
 */
import { tokenCategories, type CodeToken } from './tokens.js';

export class TokenStore {
  private readonly lineOffsets: Uint32Array;
  private readonly data: Uint32Array;
  private readonly mods: readonly (readonly string[])[];

  private constructor(
    lineOffsets: Uint32Array,
    data: Uint32Array,
    mods: readonly (readonly string[])[],
  ) {
    this.lineOffsets = lineOffsets;
    this.data = data;
    this.mods = mods;
  }

  static from(lines: readonly (readonly CodeToken[])[]): TokenStore {
    let count = 0;
    for (const l of lines) count += l.length;
    const offsets = new Uint32Array(lines.length + 1);
    const data = new Uint32Array(count * 3);
    const modIds = new Map<string, number>([['', 0]]);
    const mods: (readonly string[])[] = [[]];
    let n = 0;
    lines.forEach((line, li) => {
      offsets[li] = n;
      for (const t of line) {
        const key = t.modifiers.join(' ');
        let id = modIds.get(key);
        if (id === undefined) {
          id = mods.length;
          modIds.set(key, id);
          mods.push([...t.modifiers]);
        }
        const cat = Math.max(0, tokenCategories.indexOf(t.category));
        data[n * 3] = t.start;
        data[n * 3 + 1] = t.end;
        data[n * 3 + 2] = ((id & 0xffff) << 8) | (cat & 0xff);
        n++;
      }
    });
    offsets[lines.length] = n;
    return new TokenStore(offsets, data, mods);
  }

  get lineCount(): number {
    return this.lineOffsets.length - 1;
  }

  get tokenCount(): number {
    return this.data.length / 3;
  }

  /** Bytes held by the typed arrays (the modifier table is shared and tiny). */
  get byteLength(): number {
    return this.lineOffsets.byteLength + this.data.byteLength;
  }

  get(line: number): CodeToken[] {
    if (!(line >= 0 && line < this.lineCount)) return [];
    const out: CodeToken[] = [];
    for (let n = this.lineOffsets[line]!; n < this.lineOffsets[line + 1]!; n++) {
      const packed = this.data[n * 3 + 2]!;
      out.push({
        start: this.data[n * 3]!,
        end: this.data[n * 3 + 1]!,
        category: (tokenCategories[packed & 0xff] ?? 'text'),
        modifiers: this.mods[packed >>> 8] ?? [],
      });
    }
    return out;
  }

  /** Read-only array view that materialises a line only when it is read. */
  asArray(): CodeToken[][] {
    const get = (i: number): CodeToken[] => this.get(i);
    const count = this.lineCount;
    return new Proxy([] as CodeToken[][], {
      get(target, key, receiver) {
        if (key === 'length') return count;
        if (typeof key === 'string' && /^\d+$/.test(key)) return get(Number(key));
        return Reflect.get(target, key, receiver) as unknown;
      },
      has: (_t, key) =>
        key === 'length' || (typeof key === 'string' && /^\d+$/.test(key) && Number(key) < count),
    });
  }
}

/** Bytes per 10,000 lines used by the packed store for the given lines (CODEV-A20-F07). */
export function measureTokenMemory(lines: readonly (readonly CodeToken[])[]): {
  bytes: number;
  per10kLines: number;
  tokens: number;
} {
  const store = TokenStore.from(lines);
  return {
    bytes: store.byteLength,
    per10kLines: Math.round((store.byteLength / Math.max(1, lines.length)) * 10_000),
    tokens: store.tokenCount,
  };
}

/**
 * Recorded memory budget (CODEV-A20-F07): bytes of packed tokens for 10,000 lines of the reference
 * query sample (40 tokens a line). A test fails when the store grows beyond it.
 */
export const tokenMemoryBudget = { per10kLines: 4_900_000, tokensPerLine: 40 } as const;

/** The reference sample the budget is measured on. */
export function memorySampleLines(count = 10_000): string[] {
  return Array.from(
    { length: count },
    (_, i) =>
      `SELECT c.nombre, SUM(v.total) AS total_${i} FROM clientes c JOIN ventas v ON v.cliente_id = c.id WHERE v.fecha >= '2026-01-01' AND c.id = ${i};`,
  );
}
