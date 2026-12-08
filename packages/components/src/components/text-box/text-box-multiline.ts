/** Multiline behaviour: sizing, wrapping and editing keys. Pure unless noted. */

export interface WarTextBoxSize {
  width: number;
  height: number;
}

export interface WarTextBoxMetrics {
  lines: number;
  rows: number;
  height: number;
  overflowing: boolean;
}

/** Wraps each line at `column`, breaking words that are longer than it. */
export function hardWrap(text: string, column: number): string {
  if (!(column > 0)) return text;
  return text
    .split('\n')
    .flatMap((line) => {
      const out: string[] = [];
      let rest = line;
      while (rest.length > column) {
        const space = rest.lastIndexOf(' ', column);
        const cut = space > 0 ? space : column;
        out.push(rest.slice(0, cut));
        rest = rest.slice(space > 0 ? cut + 1 : cut);
      }
      return [...out, rest];
    })
    .join('\n');
}

export function lineCount(text: string): number {
  return text.split('\n').length;
}

export function lineAt(text: string, caret: number): number {
  return lineCount(text.slice(0, caret));
}

export interface IndentResult {
  text: string;
  start: number;
  end: number;
}

/** Inserts one indent at the caret, or indents or outdents the selected lines. */
export function indentText(
  text: string,
  start: number,
  end: number,
  unit: string,
  outdent = false,
): IndentResult {
  const block = text.slice(start, end).includes('\n');
  if (!outdent && !block) {
    const next = text.slice(0, start) + unit + text.slice(end);
    return { text: next, start: start + unit.length, end: start + unit.length };
  }
  const from = text.lastIndexOf('\n', start - 1) + 1;
  const lines = text.slice(from, end).split('\n');
  const size = unit === '\t' ? 1 : unit.length;
  const changed = lines.map((line) =>
    outdent ? line.replace(new RegExp(`^(\t| {1,${size}})`), '') : unit + line,
  );
  const joined = changed.join('\n');
  const first = (changed[0]?.length ?? 0) - (lines[0]?.length ?? 0);
  return {
    text: text.slice(0, from) + joined + text.slice(end),
    start: Math.max(from, start + first),
    end: from + joined.length,
  };
}

/** Height limits in pixels for `minRows` and `maxRows`. */
export function rowHeight(area: HTMLTextAreaElement): number {
  const style = getComputedStyle(area);
  return style.lineHeight.endsWith('px')
    ? parseFloat(style.lineHeight)
    : (parseFloat(style.fontSize) || 16) * 1.5;
}

export interface GrowOptions {
  minRows: number;
  maxRows: number | undefined;
  autoShrink: boolean;
  sizeToPlaceholder: boolean;
}

/** Sizes the textarea to its content; returns what was measured. */
export function grow(
  area: HTMLTextAreaElement,
  options: GrowOptions,
): WarTextBoxMetrics {
  const line = rowHeight(area);
  const previous = parseFloat(area.style.height) || 0;
  const borrowed = !area.value && options.sizeToPlaceholder;
  if (borrowed) area.value = area.placeholder;
  area.style.height = 'auto';
  const content = area.scrollHeight;
  if (borrowed) area.value = '';
  const min = options.minRows * line;
  const max = options.maxRows ? options.maxRows * line : Infinity;
  let height = Math.min(Math.max(content, min), Math.max(max, min));
  if (!options.autoShrink) height = Math.max(height, previous);
  area.style.height = `${height}px`;
  const overflowing = content > height + 1;
  area.style.overflowY = overflowing ? 'auto' : 'hidden';
  return {
    lines: lineCount(area.value),
    rows: Math.max(1, Math.round(content / line)),
    height,
    overflowing,
  };
}
