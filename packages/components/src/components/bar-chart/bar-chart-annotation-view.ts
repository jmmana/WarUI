/** State and interaction of reference lines, bands and annotations. */
import { html, nothing, svg } from 'lit';

import {
  axisOf,
  deviationRange,
  renderAnnotations,
  renderBands,
  renderReferenceLines,
  renderStatLines,
  statistics,
} from './bar-chart-annotations.js';
import type { AnnotationController } from './bar-chart-annotation-control.js';

/** Renders the bands and lines drawn under the bars. */
export function renderAnnotationsUnder(c: AnnotationController) {
  const g = c.geometry;
  return svg`<g data-annotation>${renderBands(
    g,
    [
      ...(c.host.statBands ?? []).map((band, i) => ({
        id: `stddev-${i}`,
        ...deviationRange(g, band),
        fill: band.fill,
        label: `±${band.k ?? 1}σ`,
      })),
      ...(c.host.bands ?? []).filter((b) => b.layer !== 'above'),
    ],
    c.host.valueAxes ?? [],
    c.handlers,
  )}</g>`;
}

/** Renders the lines and notes drawn over the bars. */
export function renderAnnotationsOver(c: AnnotationController) {
  const g = c.geometry;
  const lines = c.host.statLines ?? [];
  const stats = statistics(g, lines);
  const key = JSON.stringify(stats);
  if (key !== c.computed) {
    c.computed = key;
    if (stats.length)
      queueMicrotask(() =>
        c.host.emit('stat-lines-computed', { lines: stats }),
      );
  }
  const axes = c.host.valueAxes ?? [];
  return svg`<g data-annotation class="annotation-layer">
    ${renderBands(
      g,
      (c.host.bands ?? []).filter((b) => b.layer === 'above'),
      axes,
      c.handlers,
    )}
    ${renderStatLines(g, stats, lines, c.host.format)}
    ${renderReferenceLines(g, c.host.referenceLines ?? [], axes, c.handlers)}
    ${axes.map((axis, i) =>
      (g.axes?.some((a) => a.id === axis.id) ||
      axis.min === undefined ||
      axis.max === undefined
        ? []
        : [axis.min, axis.max]
      ).map(
        (v) => svg`<text class="value-tick second-axis" text-anchor="end"
          x=${g.horizontal ? axisOf(g, axes, axis.id).scale(v) : g.plot.x + g.plot.width - 2 - i * 40}
          y=${g.horizontal ? g.plot.y + 10 + i * 12 : axisOf(g, axes, axis.id).scale(v) + (v === axis.max ? 10 : -2)}>${v}</text>`,
      ),
    )}
    ${renderAnnotations(
      g,
      c.host.annotations ?? [],
      c.host.annotationOptions ?? {},
      c.handlers,
    )}
  </g>`;
}

/** Plain text of every reference element, for screen readers. */
export function getAnnotationSummaries(c: AnnotationController): string[] {
  const { host } = c;
  const stats = c.geometry ? statistics(c.geometry, host.statLines ?? []) : [];
  return [
    ...(host.referenceLines ?? []).map(
      (l) => `${l.label?.text ?? l.id}: ${host.format(l.value)}`,
    ),
    ...(host.bands ?? []).map(
      (b) =>
        `${b.label ?? b.id}: ${b.fromCategory ?? b.from} to ${b.toCategory ?? b.to}`,
    ),
    ...stats.map((s) => `${s.label}: ${host.format(s.value)}`),
    ...(host.annotations ?? []).map(
      (a) =>
        `${a.text ?? a.type}${a.anchor?.category ? ` at ${a.anchor.category}` : ''}`,
    ),
  ];
}

/** Cycles through the reference elements with the navigation key. */
export function handleAnnotationKey(
  c: AnnotationController,
  event: KeyboardEvent,
): void {
  const options = c.host.annotationOptions?.a11y;
  if (event.key === 'Delete' && c.host.annotationMode?.allowDelete) {
    const id = (event.target as Element).getAttribute('data-ref');
    if (id) c.remove(id);
    return;
  }
  if (event.key !== (options?.annotationNavigationKey ?? 'n')) return;
  const items = [
    ...c.host.renderRoot.querySelectorAll<SVGElement>(
      'svg g[data-ref], svg g.stat',
    ),
  ];
  if (!items.length) return;
  event.preventDefault();
  c.cursor = (c.cursor + 1) % items.length;
  const item = items[c.cursor]!;
  item.setAttribute('tabindex', '-1');
  item.setAttribute('aria-label', item.textContent.replace(/\s+/g, ' ').trim());
  item.focus();
}

/** Inline editor, summary list and table rows below the drawing. */
export function renderAnnotationsBelow(c: AnnotationController) {
  const note = c.host.annotations?.find((a) => a.id === c.editing);
  const a11y = c.host.annotationOptions?.a11y ?? {};
  const items = getAnnotationSummaries(c);
  return html`${
    note
      ? html`<input
          class="annotation-editor"
          aria-label="Annotation text"
          .value=${note.text ?? ''}
          @change=${(e: Event) =>
            c.commit(note.id, (e.target as HTMLInputElement).value)}
          @keydown=${(e: KeyboardEvent) => {
            if (e.key === 'Enter')
              c.commit(note.id, (e.target as HTMLInputElement).value);
            if (e.key === 'Escape') {
              c.editing = '';
              c.host.requestUpdate();
            }
          }}
        />`
      : nothing
  }
  ${
    items.length && a11y.annotationSummary !== false
      ? html`<p class="sr annotation-summary">
          ${(a11y.summaryTemplate ?? '{count} reference elements: {items}')
            .replace('{count}', String(items.length))
            .replace('{items}', items.join('; '))}
        </p>`
      : nothing
  }
  ${
    items.length && a11y.includeInDataTable
      ? html`<ul class="annotation-list">
          ${items.map((item) => html`<li>${item}</li>`)}
        </ul>`
      : nothing
  }`;
}
