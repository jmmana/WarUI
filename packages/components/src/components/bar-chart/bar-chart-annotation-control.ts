/** State and interaction of reference lines, bands and annotations. */
import { html, nothing, svg } from 'lit';
import {
  anchorPoint,
  axisOf,
  deviationRange,
  renderAnnotations,
  renderBands,
  renderReferenceLines,
  renderStatLines,
  statistics,
  type Geometry,
  type Handlers,
} from './bar-chart-annotations.js';
import type {
  WarBarChartAnnotation,
  WarBarChartAnnotationMode,
  WarBarChartAnnotationOptions,
  WarBarChartAnnotationState,
  WarBarChartBand,
  WarBarChartReferenceLine,
  WarBarChartStatBand,
  WarBarChartStatLine,
  WarBarChartValueAxisRef,
} from './bar-chart-annotation-types.js';

export interface AnnotationHost {
  referenceLines: WarBarChartReferenceLine[] | undefined;
  bands: WarBarChartBand[] | undefined;
  annotations: WarBarChartAnnotation[] | undefined;
  annotationMode: WarBarChartAnnotationMode | undefined;
  annotationOptions: WarBarChartAnnotationOptions | undefined;
  statLines: WarBarChartStatLine[] | undefined;
  statBands: WarBarChartStatBand[] | undefined;
  valueAxes: WarBarChartValueAxisRef[] | undefined;
  readonly renderRoot: HTMLElement | DocumentFragment;
  emit: (name: string, detail: unknown) => boolean;
  format: (value: number) => string;
  requestUpdate: () => void;
}

export class AnnotationController {
  geometry!: Geometry;
  editing = '';
  private cursor = -1;
  private computed = '';
  private serial = 0;

  constructor(private readonly host: AnnotationHost) {}

  state(): WarBarChartAnnotationState {
    const { referenceLines, bands, annotations } = this.host;
    return structuredClone({
      referenceLines: referenceLines ?? [],
      bands: bands ?? [],
      annotations: annotations ?? [],
    });
  }

  restore(state: Partial<WarBarChartAnnotationState>): void {
    Object.assign(this.host, structuredClone(state));
    this.changed();
  }

  private changed(): void {
    this.host.emit('annotation-state-change', this.state());
  }

  add(note: Partial<WarBarChartAnnotation>): string {
    const id = note.id ?? `note-${++this.serial}`;
    const full: WarBarChartAnnotation = {
      type: this.host.annotationMode?.defaultType ?? 'text',
      text: 'Note',
      ...note,
      id,
    };
    this.host.annotations = [...(this.host.annotations ?? []), full];
    this.host.emit('annotation-create', full);
    this.changed();
    return id;
  }

  update(id: string, patch: Partial<WarBarChartAnnotation>): boolean {
    const list = this.host.annotations ?? [];
    if (!list.some((a) => a.id === id)) return false;
    this.host.annotations = list.map((a) =>
      a.id === id ? { ...a, ...patch, id } : a,
    );
    this.host.emit('annotation-edit', { id, patch });
    this.changed();
    return true;
  }

  remove(id: string): boolean {
    const list = this.host.annotations ?? [];
    if (!list.some((a) => a.id === id)) return false;
    this.host.annotations = list.filter((a) => a.id !== id);
    this.host.emit('annotation-delete', { id });
    this.changed();
    return true;
  }

  /** In annotate mode a click on a bar adds a note to it. */
  clickBar(category: string, seriesId: string, value: number): void {
    if (!this.host.annotationMode?.enabled) return;
    this.editing = this.add({
      anchor: { mode: 'data', category, seriesId, value },
    });
  }

  private commit(id: string, text: string): void {
    this.editing = '';
    this.update(id, { text });
    this.host.requestUpdate();
  }

  private readonly handlers: Handlers = {
    down: (kind, id, event) => this.drag(kind, id, event),
    act: (kind, id, type) => {
      const name = kind === 'line' ? 'reference-line' : kind;
      this.host.emit(`${name}-${type}`, { id });
    },
    edit: (id) => {
      if (!this.host.annotationMode?.enabled) return;
      this.editing = id;
      this.host.requestUpdate();
    },
  };

  private invert(pixel: number, axisId?: string): number {
    const axis = axisOf(this.geometry, this.host.valueAxes ?? [], axisId);
    const a = axis.scale(axis.low);
    const b = axis.scale(axis.high);
    return axis.low + ((pixel - a) / (b - a || 1)) * (axis.high - axis.low);
  }

  /** Moves a draggable reference line to a value, within its limits. */
  setLine(id: string, value: number): number | undefined {
    const line = this.host.referenceLines?.find((l) => l.id === id);
    if (!line) return undefined;
    let next = line.snap ? Math.round(value / line.snap) * line.snap : value;
    next = Math.min(
      line.max ?? Infinity,
      Math.max(line.min ?? -Infinity, next),
    );
    next = Number(next.toPrecision(10));
    this.host.referenceLines = this.host.referenceLines!.map((l) =>
      l.id === id ? { ...l, value: next } : l,
    );
    return next;
  }

  /** Moves an annotation by pixels and re-anchors it. */
  move(id: string, dx: number, dy: number): void {
    const note = this.host.annotations?.find((a) => a.id === id);
    if (!note) return;
    const g = this.geometry;
    const x = note.dragConstraint === 'y' ? 0 : dx;
    const y = note.dragConstraint === 'x' ? 0 : dy;
    const anchor = note.anchor ?? {};
    const at = anchorPoint(g, anchor);
    if (!at) return;
    const clampX = (v: number) =>
      Math.min(g.plot.x + g.plot.width, Math.max(g.plot.x, v));
    const clampY = (v: number) =>
      Math.min(g.plot.y + g.plot.height, Math.max(g.plot.y, v));
    const bound = note.dragConstraint === 'plot';
    const px = bound ? clampX(at.x + x) : at.x + x;
    const py = bound ? clampY(at.y + y) : at.y + y;
    let patch: Partial<WarBarChartAnnotation>;
    if (anchor.mode === 'pixel' || anchor.mode === 'relative') {
      const scaleX = anchor.mode === 'relative' ? g.plot.width : 1;
      const scaleY = anchor.mode === 'relative' ? g.plot.height : 1;
      const flipX = anchor.origin?.endsWith('right') ? -1 : 1;
      const flipY = anchor.origin?.startsWith('bottom') ? -1 : 1;
      patch = {
        anchor: {
          ...anchor,
          x: (anchor.x ?? 0) + (flipX * (px - at.x)) / scaleX,
          y: (anchor.y ?? 0) + (flipY * (py - at.y)) / scaleY,
        },
      };
    } else if (note.reanchorOnDrop === false) {
      patch = {
        offset: {
          x: (note.offset?.x ?? 0) + x,
          y: (note.offset?.y ?? 0) + y,
        },
      };
    } else {
      const along = g.horizontal ? py : px;
      const index = Math.min(
        g.categories.length - 1,
        Math.max(0, Math.floor((along - g.bandStart(0)) / g.band)),
      );
      patch = {
        anchor: {
          mode: 'data',
          category: g.categories[index],
          value: Math.round(this.invert(g.horizontal ? px : py) * 100) / 100,
        },
      };
    }
    this.update(id, patch);
  }

  private drag(kind: 'line' | 'annotation', id: string, start: PointerEvent) {
    const list =
      kind === 'line' ? this.host.referenceLines : this.host.annotations;
    if (!list?.find((item) => item.id === id)?.draggable) return;
    start.preventDefault();
    start.stopPropagation();
    const svgBox = (start.target as Element)
      .closest('svg')!
      .getBoundingClientRect();
    const name = kind === 'line' ? 'reference-line' : 'annotation';
    // Offsets are measured from the press, so snapping cannot swallow them.
    const initial = this.host.annotations;
    let value: number | undefined;
    this.host.emit(`${name}-drag-start`, { id });
    const move = (event: PointerEvent) => {
      if (kind === 'line') {
        const { horizontal } = this.geometry;
        const pixel = horizontal
          ? event.clientX - svgBox.left
          : event.clientY - svgBox.top;
        const line = this.host.referenceLines!.find((l) => l.id === id)!;
        value = this.setLine(id, this.invert(pixel, line.axisId));
        this.host.emit(`${name}-drag`, { id, value });
      } else {
        this.host.annotations = initial;
        this.move(
          id,
          event.clientX - start.clientX,
          event.clientY - start.clientY,
        );
        this.host.emit(`${name}-drag`, { id });
      }
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      this.host.emit(`${name}-drag-end`, { id, value });
      this.changed();
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  }

  /** Bar color imposed by the highest threshold the value reaches. */
  colorFor(value: number): string | undefined {
    const hit = (this.host.referenceLines ?? [])
      .filter((l) => l.colorBars && value >= l.value)
      .sort((a, b) => b.value - a.value)[0];
    if (!hit) return undefined;
    return typeof hit.colorBars === 'string'
      ? hit.colorBars
      : `var(--war-color-${hit.severity === 'critical' ? 'danger' : (hit.severity ?? 'warning')})`;
  }

  /** True when a deviation band asks to outline this value. */
  isOutlier(value: number): boolean {
    return (this.host.statBands ?? []).some((band) => {
      if (!band.highlightOutside) return false;
      const { from, to } = deviationRange(this.geometry, band);
      return value < from || value > to;
    });
  }

  under() {
    const g = this.geometry;
    return svg`<g data-annotation>${renderBands(
      g,
      [
        ...(this.host.statBands ?? []).map((band, i) => ({
          id: `stddev-${i}`,
          ...deviationRange(g, band),
          fill: band.fill,
          label: `±${band.k ?? 1}σ`,
        })),
        ...(this.host.bands ?? []).filter((b) => b.layer !== 'above'),
      ],
      this.host.valueAxes ?? [],
      this.handlers,
    )}</g>`;
  }

  over() {
    const g = this.geometry;
    const lines = this.host.statLines ?? [];
    const stats = statistics(g, lines);
    const key = JSON.stringify(stats);
    if (key !== this.computed) {
      this.computed = key;
      if (stats.length)
        queueMicrotask(() =>
          this.host.emit('stat-lines-computed', { lines: stats }),
        );
    }
    const axes = this.host.valueAxes ?? [];
    return svg`<g data-annotation class="annotation-layer">
      ${renderBands(
        g,
        (this.host.bands ?? []).filter((b) => b.layer === 'above'),
        axes,
        this.handlers,
      )}
      ${renderStatLines(g, stats, lines, this.host.format)}
      ${renderReferenceLines(g, this.host.referenceLines ?? [], axes, this.handlers)}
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
        this.host.annotations ?? [],
        this.host.annotationOptions ?? {},
        this.handlers,
      )}
    </g>`;
  }

  /** Plain text of every reference element, for screen readers. */
  summaries(): string[] {
    const { host } = this;
    const stats = this.geometry
      ? statistics(this.geometry, host.statLines ?? [])
      : [];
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
  key(event: KeyboardEvent): void {
    const options = this.host.annotationOptions?.a11y;
    if (event.key === 'Delete' && this.host.annotationMode?.allowDelete) {
      const id = (event.target as Element).getAttribute('data-ref');
      if (id) this.remove(id);
      return;
    }
    if (event.key !== (options?.annotationNavigationKey ?? 'n')) return;
    const items = [
      ...this.host.renderRoot.querySelectorAll<SVGElement>(
        'svg g[data-ref], svg g.stat',
      ),
    ];
    if (!items.length) return;
    event.preventDefault();
    this.cursor = (this.cursor + 1) % items.length;
    const item = items[this.cursor]!;
    item.setAttribute('tabindex', '-1');
    item.setAttribute(
      'aria-label',
      item.textContent.replace(/\s+/g, ' ').trim(),
    );
    item.focus();
  }

  /** Inline editor, summary list and table rows below the drawing. */
  below() {
    const note = this.host.annotations?.find((a) => a.id === this.editing);
    const a11y = this.host.annotationOptions?.a11y ?? {};
    const items = this.summaries();
    return html`${
      note
        ? html`<input
            class="annotation-editor"
            aria-label="Annotation text"
            .value=${note.text ?? ''}
            @change=${(e: Event) =>
              this.commit(note.id, (e.target as HTMLInputElement).value)}
            @keydown=${(e: KeyboardEvent) => {
              if (e.key === 'Enter')
                this.commit(note.id, (e.target as HTMLInputElement).value);
              if (e.key === 'Escape') {
                this.editing = '';
                this.host.requestUpdate();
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
}
