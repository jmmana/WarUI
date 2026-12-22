import type { WarRadarChartScore } from './radar-chart-types.js';
import { polygonArea } from './radar-math.js';
import type * as Editable from './features/editable.js';
import { getRadarChartHost } from './radar-chart-host.js';
import { RadarChartBaseView } from './radar-chart-base-view.js';

/** Value editing, undo and keyboard handling of the radar chart. */
export abstract class RadarChartBaseEditing extends RadarChartBaseView {
  /** Total, average and enclosed area (0 to 1 of the outer ring) per series. */
  getScores(): WarRadarChartScore[] {
    const host = getRadarChartHost(this);
    const names = [...new Set(this.visible().map((m) => m.series!))];
    return names.map((name) => {
      const own = this.visible().filter((m) => m.series === name);
      const total = own.reduce((s, m) => s + m.value, 0);
      return {
        name,
        total,
        average: total / (own.length || 1),
        area: polygonArea(
          own.map((m) => host.fraction(host.axisOf(m), m.value)),
        ),
      };
    });
  }


  /** Changes one value, remembering the old one for `undo()`. */
  setValue(series: string, axis: string, value: number): void {
    const host = getRadarChartHost(this);
    const key = `${series}/${axis}`;
    const mark = this.marks.find((m) => m.key === key);
    if (!mark) return;
    host.edits.push({ key, value: mark.value });
    this.change(key, value);
  }


  undo(): void {
    const host = getRadarChartHost(this);
    const last = host.edits.pop();
    if (last) this.change(last.key, last.value);
  }


  private change(key: string, value: number): void {
    const host = getRadarChartHost(this);
    host.changed.set(key, value);
    const [series, axis] = key.split('/');
    this.emit('value-input', { series, axis, value });
    this.requestUpdate();
  }


  /** Selects every point on one axis. */
  selectAxis(axis: string): void {
    this.setSelection(
      this.visible()
        .filter((m) => m.label === axis)
        .map((m) => m.key),
    );
  }


  private nudge(key: string, steps: number): void {
    const host = getRadarChartHost(this);
    const mark = this.marks.find((m) => m.key === key)!;
    const axis = host.axisOf(mark);
    const [low, high] = host.extent(axis);
    this.setValue(
      mark.series!,
      mark.label,
      Math.min(high, Math.max(low, mark.value + steps * host.step)),
    );
  }


  private readonly keys = (event: KeyboardEvent) => {
    const host = getRadarChartHost(this);
    const key = (event.target as Element).closest?.<SVGElement>('.mark')
      ?.dataset['key'];
    if (!key) return;
    if (host.editable && (event.key === '+' || event.key === '-')) {
      event.preventDefault();
      this.nudge(key, event.key === '+' ? 1 : -1);
      return;
    }
    const down = event.key === 'ArrowDown';
    if (!down && event.key !== 'ArrowUp') return;
    // Up and down move between series on the same axis.
    const [series, axis] = key.split('/');
    const names = [...new Set(this.visible().map((m) => m.series!))];
    const next =
      names[
        (names.indexOf(series!) + (down ? 1 : -1) + names.length) % names.length
      ];
    event.preventDefault();
    event.stopPropagation();
    this.focusItem(`${next}/${axis}`);
  };


  private readonly down = (event: PointerEvent) => {
    const host = getRadarChartHost(this);
    const target = event.target as Element;
    const axis = target.closest?.<SVGElement>('[data-axis]')?.dataset['axis'];
    if (axis && this.selectionMode !== 'none') this.selectAxis(axis);
    if (host.editable)
      host.dragging =
        target.closest?.<SVGElement>('.mark')?.dataset['key'] ?? '';
  };


  /** Drags the point under the pointer. */
  private readonly handleMove = (event: PointerEvent) =>
    this.feature<typeof Editable>('editable')?.handleDrag(getRadarChartHost(this), event);


  private readonly release = () => {
    const host = getRadarChartHost(this);
    host.dragging = '';
  };
}
