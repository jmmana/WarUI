/** Where each source line starts in the textarea, also when long lines wrap. */
const cache = new WeakMap<
  HTMLTextAreaElement,
  { key: string; tops: number[] }
>();

/** What the copy that is measured must share with the textarea. */
const SHARED = [
  'font-family',
  'font-size',
  'font-weight',
  'letter-spacing',
  'line-height',
  'overflow-wrap',
  'tab-size',
  'white-space',
  'word-break',
];

/** Lays the lines out in a hidden copy of the textarea and reads where each one starts. */
function measureLineTops(
  area: HTMLTextAreaElement,
  lines: readonly string[],
): number[] {
  const style = getComputedStyle(area);
  const copy = document.createElement('div');
  for (const name of SHARED)
    copy.style.setProperty(name, style.getPropertyValue(name));
  const padding =
    (parseFloat(style.paddingLeft) || 0) +
    (parseFloat(style.paddingRight) || 0);
  Object.assign(copy.style, {
    position: 'absolute',
    visibility: 'hidden',
    inlineSize: `${area.clientWidth - padding}px`,
  });
  for (const line of lines)
    copy.appendChild(document.createElement('div')).textContent =
      line || '\u00a0';
  area.parentNode!.append(copy);
  const tops = [...copy.children].map((row) => (row as HTMLElement).offsetTop);
  tops.push(copy.offsetHeight);
  copy.remove();
  return tops;
}

/** The top of every line, and after them the height of the text, in pixels of content. */
export function getLineTops(
  area: HTMLTextAreaElement,
  lineHeight: number,
  isWrapping: boolean,
): number[] {
  const lines = area.value.split('\n');
  if (!isWrapping)
    return Array.from({ length: lines.length + 1 }, (_, i) => i * lineHeight);
  const key = `${area.clientWidth}|${lineHeight}|${area.value}`;
  const known = cache.get(area);
  if (known?.key === key) return known.tops;
  const tops = measureLineTops(area, lines);
  cache.set(area, { key, tops });
  return tops;
}

/** The line, with the fraction of it already passed, at a height of the text. */
export function getLineAt(tops: readonly number[], at: number): number {
  let low = 0;
  let high = tops.length - 2;
  while (low < high) {
    const middle = Math.ceil((low + high) / 2);
    if (tops[middle]! <= at) low = middle;
    else high = middle - 1;
  }
  const height = tops[low + 1]! - tops[low]!;
  const passed = height > 0 ? (at - tops[low]!) / height : 0;
  return low + Math.min(Math.max(passed, 0), 1);
}

/** The height of the text at which a line, with its fraction, starts. */
export function getTopOfLine(tops: readonly number[], line: number): number {
  const last = tops.length - 2;
  const whole = Math.min(Math.max(Math.floor(line), 0), last);
  const passed = Math.min(Math.max(line - whole, 0), 1);
  return tops[whole]! + passed * (tops[whole + 1]! - tops[whole]!);
}
