/** The invisible, selectable text over a page, and its search highlights. */
import { highlightSegments } from '@warlockcode/warui-core/listbox/multi-search';
import type {
  WarPdfViewerPage,
  WarPdfViewerTextRun,
} from './pdf-viewer-types.js';

export interface TextLayer {
  element: HTMLDivElement;
  /** One span per run, in the order of the runs. */
  spans: HTMLSpanElement[];
}

/** A highlighted range inside one run. */
export interface TextRange {
  run: number;
  start: number;
  end: number;
  current: boolean;
}

let measure: CanvasRenderingContext2D | null | undefined;

/** Width of a run drawn with the fallback font, or 0 without canvas. */
function getTextWidth(text: string, size: number): number {
  measure ??= document.createElement('canvas').getContext('2d');
  if (!measure) return 0;
  measure.font = `${size}px sans-serif`;
  return measure.measureText(text).width;
}

/** Places one run; percentages keep it in place while the page rescales. */
function createSpan(
  page: WarPdfViewerPage,
  run: WarPdfViewerTextRun,
  scale: number,
): HTMLSpanElement {
  const span = document.createElement('span');
  span.textContent = run.text;
  span.dir = 'auto';
  const size = run.height * scale;
  const { style } = span;
  style.left = `${(run.x / page.width) * 100}%`;
  style.top = `${(run.y / page.height) * 100}%`;
  style.fontSize = `${size}px`;
  const natural = getTextWidth(run.text, size);
  const stretch = natural ? ` scaleX(${(run.width * scale) / natural})` : '';
  const turn = run.angle ? `rotate(${run.angle}deg)` : '';
  if (turn || stretch) style.transform = `${turn}${stretch}`.trim();
  return span;
}

/** Builds the selectable text of a page. */
export function renderTextLayer(
  page: WarPdfViewerPage,
  runs: readonly WarPdfViewerTextRun[],
  scale: number,
): TextLayer {
  const element = document.createElement('div');
  element.className = 'text';
  element.setAttribute('part', 'text-layer');
  const spans = runs.map((run) => {
    const span = createSpan(page, run, scale);
    element.append(span);
    // Copied text keeps its lines.
    if (run.endsLine) element.append(document.createElement('br'));
    return span;
  });
  return { element, spans };
}

/** Wraps the matched pieces of a span in `<mark>`; plain text nodes only. */
function renderMarks(
  span: HTMLSpanElement,
  ranges: readonly TextRange[],
): void {
  const text = span.textContent ?? '';
  const current = ranges.filter((range) => range.current);
  const segments = highlightSegments(
    text,
    ranges.map((range) => [range.start, range.end] as const),
  );
  let at = 0;
  span.replaceChildren(
    ...segments.map((segment) => {
      const start = at;
      at += segment.text.length;
      if (!segment.match) return document.createTextNode(segment.text);
      const mark = document.createElement('mark');
      mark.setAttribute('part', 'highlight');
      if (current.some((range) => range.start < at && range.end > start))
        mark.className = 'is-current';
      mark.textContent = segment.text;
      return mark;
    }),
  );
}

/** Replaces the highlights of a layer. */
export function updateHighlights(
  layer: TextLayer,
  ranges: readonly TextRange[],
): void {
  layer.spans.forEach((span, run) => {
    const own = ranges.filter((range) => range.run === run);
    if (own.length) renderMarks(span, own);
    else if (span.firstElementChild) span.textContent = span.textContent ?? '';
  });
}
