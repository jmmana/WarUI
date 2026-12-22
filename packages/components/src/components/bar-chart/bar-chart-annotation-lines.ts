/** State and interaction of reference lines, bands and annotations. */
import { anchorPoint, axisOf } from './bar-chart-annotations.js';
import type { WarBarChartAnnotation } from './bar-chart-annotation-types.js';
import type { AnnotationController } from './bar-chart-annotation-control.js';

/** Moves a reference line to a value, within its limits and the axis domain. */
export function applyLineValue(
  c: AnnotationController,
  id: string,
  value: number,
): number | undefined {
  const line = c.host.referenceLines?.find((l) => l.id === id);
  if (!line) return undefined;
  const shared = c.host.thresholdLines;
  const snap =
    line.snap ?? (typeof shared?.snap === 'number' ? shared.snap : 0);
  let next = snap ? Math.round(value / snap) * snap : value;
  if (shared?.snap === true && c.geometry) {
    const data = c.geometry.rows.flat().filter((v): v is number => v !== null);
    next = data.reduce(
      (best, v) => (Math.abs(v - value) < Math.abs(best - value) ? v : best),
      data[0] ?? next,
    );
  }
  if (c.geometry) {
    const axis = axisOf(c.geometry, c.host.valueAxes ?? [], line.axisId);
    next = Math.min(axis.high, Math.max(axis.low, next));
  }
  next = Math.min(line.max ?? Infinity, Math.max(line.min ?? -Infinity, next));
  next = Number(next.toPrecision(10));
  c.host.referenceLines = c.host.referenceLines!.map((l) =>
    l.id === id ? { ...l, value: next } : l,
  );
  return next;
}

/** Creates the annotation patch that follows a drag, by anchor mode. */
function createMovePatch(
  c: AnnotationController,
  note: WarBarChartAnnotation,
  move: {
    at: { x: number; y: number };
    px: number;
    py: number;
    x: number;
    y: number;
  },
): Partial<WarBarChartAnnotation> {
  const g = c.geometry;
  const anchor = note.anchor ?? {};
  const { at, px, py, x, y } = move;
  if (anchor.mode === 'pixel' || anchor.mode === 'relative') {
    const scaleX = anchor.mode === 'relative' ? g.plot.width : 1;
    const scaleY = anchor.mode === 'relative' ? g.plot.height : 1;
    const flipX = anchor.origin?.endsWith('right') ? -1 : 1;
    const flipY = anchor.origin?.startsWith('bottom') ? -1 : 1;
    return {
      anchor: {
        ...anchor,
        x: (anchor.x ?? 0) + (flipX * (px - at.x)) / scaleX,
        y: (anchor.y ?? 0) + (flipY * (py - at.y)) / scaleY,
      },
    };
  }
  if (note.reanchorOnDrop === false)
    return {
      offset: {
        x: (note.offset?.x ?? 0) + x,
        y: (note.offset?.y ?? 0) + y,
      },
    };
  const along = g.horizontal ? py : px;
  const index = Math.min(
    g.categories.length - 1,
    Math.max(0, Math.floor((along - g.bandStart(0)) / g.band)),
  );
  return {
    anchor: {
      mode: 'data',
      category: g.categories[index],
      value: Math.round(c.invert(g.horizontal ? px : py) * 100) / 100,
    },
  };
}

/** Moves an annotation by pixels and re-anchors it. */
export function applyAnnotationMove(
  c: AnnotationController,
  id: string,
  dx: number,
  dy: number,
): void {
  const note = c.host.annotations?.find((a) => a.id === id);
  if (!note) return;
  const g = c.geometry;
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
  const patch = createMovePatch(c, note, { at, px, py, x, y });
  c.update(id, patch);
}

/** Moves an editable threshold programmatically; fires both threshold events. */
export function applyThresholdValue(
  c: AnnotationController,
  id: string,
  value: number,
): number | undefined {
  const next = c.setLine(id, value);
  if (next === undefined) return undefined;
  c.host.emit('threshold-change', { id, value: next });
  c.host.emit('threshold-change-end', { id, value: next });
  return next;
}

/** Arrow keys move an editable threshold by its step; Shift multiplies it by 10. */
export function handleThresholdKey(
  c: AnnotationController,
  id: string,
  event: KeyboardEvent,
): void {
  const line = c.host.referenceLines?.find((l) => l.id === id);
  const arrows: Record<string, number> = {
    ArrowUp: 1,
    ArrowRight: 1,
    ArrowDown: -1,
    ArrowLeft: -1,
  };
  const sign = arrows[event.key];
  if (!line || !sign || !c.thresholdOf(id)) return;
  event.preventDefault();
  const step =
    (line.step ?? c.host.thresholdLines?.step ?? 1) * (event.shiftKey ? 10 : 1);
  c.setThreshold(id, line.value + sign * step);
}

/** Drags a line or annotation with the pointer. */
export function handleAnnotationDrag(
  c: AnnotationController,
  kind: 'line' | 'annotation',
  id: string,
  start: PointerEvent,
) {
  const list = kind === 'line' ? c.host.referenceLines : c.host.annotations;
  const item = list?.find((entry) => entry.id === id);
  const threshold = kind === 'line' && c.thresholdOf(id);
  if (!item?.draggable && !threshold) return;
  start.preventDefault();
  start.stopPropagation();
  const svgBox = (start.target as Element)
    .closest('svg')!
    .getBoundingClientRect();
  const name = kind === 'line' ? 'reference-line' : 'annotation';
  // Offsets are measured from the press, so snapping cannot swallow them.
  const initial = c.host.annotations;
  let value: number | undefined;
  c.host.emit(`${name}-drag-start`, { id });
  const move = (event: PointerEvent) => {
    if (kind === 'line') {
      const { horizontal } = c.geometry;
      const pixel = horizontal
        ? event.clientX - svgBox.left
        : event.clientY - svgBox.top;
      const line = c.host.referenceLines!.find((l) => l.id === id)!;
      value = c.setLine(id, c.invert(pixel, line.axisId));
      c.host.emit(`${name}-drag`, { id, value });
      if (threshold) c.host.emit('threshold-change', { id, value });
    } else {
      c.host.annotations = initial;
      c.move(id, event.clientX - start.clientX, event.clientY - start.clientY);
      c.host.emit(`${name}-drag`, { id });
    }
  };
  const up = () => {
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', up);
    c.host.emit(`${name}-drag-end`, { id, value });
    if (threshold) c.host.emit('threshold-change-end', { id, value });
    c.changed();
  };
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
}

/** Computes the data value under a pixel offset. */
export function computeAnnotationValue(
  c: AnnotationController,
  pixel: number,
  axisId?: string,
): number {
  const axis = axisOf(c.geometry, c.host.valueAxes ?? [], axisId);
  const a = axis.scale(axis.low);
  const b = axis.scale(axis.high);
  return axis.low + ((pixel - a) / (b - a || 1)) * (axis.high - axis.low);
}
