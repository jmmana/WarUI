import { type MdBlock } from './md-parse.js';
import type { MdPoint, MdPosition } from './md-ast-walk.js';

export interface Source {
  lines: string[];
  starts: number[];
}

/** Splits the source text into lines with the offset where each line starts. */
export function getSourceLines(text: string): Source {
  const lines = text.split('\n');
  const starts: number[] = [];
  let at = 0;
  for (const l of lines) {
    starts.push(at);
    at += l.length + 1;
  }
  return { lines, starts };
}

/** Builds the source-position helpers (points, spans, inline index mappers) of one source text. */
export function createAstPositions(src: Source) {
  const point = (line: number, column: number): MdPoint => {
    const l = Math.min(Math.max(line, 1), src.lines.length);
    return {
      line: l,
      column,
      offset: (src.starts[l - 1] ?? 0) + column - 1,
    };
  };
  const lineEnd = (line: number): MdPoint =>
    point(line, (src.lines[Math.max(line, 1) - 1]?.length ?? 0) + 1);

  /** The 1-based column where the content of a block starts on its first line. */
  const startCol = (line: number, skipMarker: boolean): number => {
    const text = src.lines[line - 1] ?? '';
    const m = skipMarker
      ? /^[ \t]*(?:>[ \t]?)*(?:(?:[-*+]|\d{1,9}[.)])[ \t]+)?/.exec(text)
      : /^[ \t]*(?:>[ \t]?)*/.exec(text);
    return (m?.[0].length ?? 0) + 1;
  };

  const spanOf = (b: MdBlock, skipMarker: boolean): MdPosition => {
    let last = Math.max(b.end, b.line + 1);
    while (last > b.line + 1 && (src.lines[last - 1] ?? '').trim() === '')
      last--;
    const isContainer = b.t === 'quote' || b.t === 'list';
    const first = src.lines[b.line] ?? '';
    const col = isContainer
      ? /^[ \t]*/.exec(first)![0].length + 1
      : startCol(b.line + 1, skipMarker);
    return { start: point(b.line + 1, col), end: lineEnd(last) };
  };

  const mapper = createInlineMapper(src, point);
  return { point, lineEnd, startCol, spanOf, mapper };
}


/** Builds the mapper from indexes in one raw inline string to source points. */
function createInlineMapper(src: Source, point: (line: number, column: number) => MdPoint) {
  /** Maps indexes into one raw inline string to source points. */
  const mapper = (
    raw: string,
    firstLine: number,
    cellOffset?: { line: number; col: number },
  ) => {
    const rawLines = raw.split('\n');
    const starts: number[] = [];
    let at = 0;
    for (const l of rawLines) {
      starts.push(at);
      at += l.length + 1;
    }
    const cols = rawLines.map((rl, k) => {
      if (cellOffset) return cellOffset.col;
      const srcLine = src.lines[firstLine - 1 + k] ?? '';
      const idx = srcLine.lastIndexOf(rl);
      return (idx >= 0 ? idx : /^[ \t]*/.exec(srcLine)![0].length) + 1;
    });
    return (index: number): MdPoint => {
      let k = 0;
      while (k + 1 < starts.length && starts[k + 1]! <= index) k++;
      const line = (cellOffset?.line ?? firstLine) + k;
      return point(line, cols[k]! + (index - starts[k]!));
    };
  };
  return mapper;
}
