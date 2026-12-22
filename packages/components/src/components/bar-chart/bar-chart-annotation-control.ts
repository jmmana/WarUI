/** State and interaction of reference lines, bands and annotations. */
import {
  deviationRange,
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
  WarBarChartThresholdLines,
  WarBarChartValueAxisRef,
} from './bar-chart-annotation-types.js';

import {
  applyLineValue,
  applyAnnotationMove,
  applyThresholdValue,
  handleThresholdKey,
  handleAnnotationDrag,
  computeAnnotationValue,
} from './bar-chart-annotation-lines.js';

import {
  renderAnnotationsUnder,
  renderAnnotationsOver,
  handleAnnotationKey,
  renderAnnotationsBelow,
} from './bar-chart-annotation-view.js';

export interface AnnotationHost {
  referenceLines: WarBarChartReferenceLine[] | undefined;
  bands: WarBarChartBand[] | undefined;
  annotations: WarBarChartAnnotation[] | undefined;
  annotationMode: WarBarChartAnnotationMode | undefined;
  annotationOptions: WarBarChartAnnotationOptions | undefined;
  statLines: WarBarChartStatLine[] | undefined;
  statBands: WarBarChartStatBand[] | undefined;
  valueAxes: WarBarChartValueAxisRef[] | undefined;
  thresholdLines?: WarBarChartThresholdLines;
  readonly renderRoot: HTMLElement | DocumentFragment;
  emit: (name: string, detail: unknown) => boolean;
  format: (value: number) => string;
  requestUpdate: () => void;
}

export class AnnotationController {
  geometry!: Geometry;
  editing = '';
  cursor = -1;
  computed = '';
  serial = 0;

  constructor(readonly host: AnnotationHost) {}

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

  changed(): void {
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

  commit(id: string, text: string): void {
    this.editing = '';
    this.update(id, { text });
    this.host.requestUpdate();
  }

  readonly handlers: Handlers = {
    down: (kind, id, event) => this.drag(kind, id, event),
    editable: (id) => this.thresholdOf(id),
    key: (id, event) => this.thresholdKey(id, event),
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

  invert(pixel: number, axisId?: string): number {
    return computeAnnotationValue(this, pixel, axisId);
  }

  get thresholdOf() {
    return (id: string) => {
      const line = this.host.referenceLines?.find((l) => l.id === id);
      const own = Boolean(line?.editable);
      const shared = Boolean(
        this.host.thresholdLines?.editable && line?.colorBars,
      );
      return own || shared;
    };
  }

  setLine(id: string, value: number): number | undefined {
    return applyLineValue(this, id, value);
  }

  move(id: string, dx: number, dy: number): void {
    return applyAnnotationMove(this, id, dx, dy);
  }

  setThreshold(id: string, value: number): number | undefined {
    return applyThresholdValue(this, id, value);
  }

  thresholdKey(id: string, event: KeyboardEvent): void {
    return handleThresholdKey(this, id, event);
  }

  drag(kind: 'line' | 'annotation', id: string, start: PointerEvent) {
    return handleAnnotationDrag(this, kind, id, start);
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
    return renderAnnotationsUnder(this);
  }

  over() {
    return renderAnnotationsOver(this);
  }

  key(event: KeyboardEvent): void {
    return handleAnnotationKey(this, event);
  }

  below() {
    return renderAnnotationsBelow(this);
  }
}
