// Public methods: layout.
import { BarChartApiViewport } from './bar-chart-api-viewport.js';
import { suggestBreak } from './bar-chart-breaks.js';
import { formatValue } from './bar-chart-series-style.js';
import type { BarChartHost } from './bar-chart-host.js';
import { WarBarChart } from './war-bar-chart.js';

/** Public methods: layout. */
export class BarChartApiLayout extends BarChartApiViewport {
  /** Scrolls a `minBandWidth` or zoomed axis so a category is centred. */
  scrollCategoryIntoView(category: string): boolean {
    const chart = this as unknown as BarChartHost;
    const index = chart.allRows.findIndex((r) => r.category === category);
    if (index < 0) return false;
    const { start, end } = chart.zoomer.view;
    const size = end - start;
    const from = Math.max(
      0,
      Math.min(chart.allRows.length - size, index - Math.floor(size / 2)),
    );
    chart.zoomer.set({ start: from, end: from + size });
    return true;
  }

  /** Folds or opens a group of `categoryAxis.levels`. */
  toggleGroup(path: string): void {
    const collapsed = !this.collapsedGroups.includes(path);
    this.collapsedGroups = collapsed
      ? [...this.collapsedGroups, path]
      : this.collapsedGroups.filter((p) => p !== path);
    this.emit('group-toggle', { path, collapsed });
  }

  /** A break over the largest gap of the data, when that gap is over half of the domain. */
  suggestAxisBreak(): { from: number; to: number } | undefined {
    const chart = this as unknown as BarChartHost;
    return suggestBreak(chart.shapes.map((shape) => shape.value));
  }

  /**
   * Switches the layout. Bars move from where they are now to their new
   * place; calling again mid-transition starts from the current geometry.
   * `layout-change` fires once at the end with the old and new layout.
   */
  async setLayout(next: BarChartHost['layout']): Promise<void> {
    const chart = this as unknown as BarChartHost;
    const run = ++chart.layoutRun;
    const previous = this.layout;
    const first = new Map<string, DOMRect>();
    for (const bar of chart.shadowRoot?.querySelectorAll('path.bar') ?? [])
      first.set(bar.getAttribute('data-id') ?? '', bar.getBoundingClientRect());
    this.layout = next;
    await chart.updateComplete;
    const anim =
      this.animation === false ? 0 : (this.animation?.duration ?? 400);
    const still =
      !anim ||
      globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const animations: Animation[] = [];
    if (!still)
      for (const bar of chart.shadowRoot?.querySelectorAll('path.bar') ?? []) {
        const from = first.get(bar.getAttribute('data-id') ?? '');
        const to = bar.getBoundingClientRect();
        if (!from || !to.width || !to.height) continue;
        const dx = from.left - to.left;
        const dy = from.top - to.top;
        const sx = from.width / to.width;
        const sy = from.height / to.height;
        const played = chart.motion.play(
          bar,
          [
            {
              transformOrigin: 'top left',
              transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`,
            },
            { transformOrigin: 'top left', transform: 'none' },
          ],
          {
            duration: anim,
            easing: this.animation ? this.animation.easing : undefined,
          },
        );
        if (played) animations.push(played);
      }
    await Promise.allSettled(animations.map((a) => a.finished));
    if (run === chart.layoutRun && previous !== next)
      this.emit('layout-change', { previous, next });
  }

  /** Sets one option by name, as `el[name] = value`, ignoring unknown names. */
  setOption(name: string, value: unknown): boolean {
    const chart = this as unknown as BarChartHost;
    if (!Object.hasOwn(WarBarChart.properties, name)) return false;
    (chart as unknown as Record<string, unknown>)[name] = value;
    return true;
  }

  /** Plain-language description of the value axis: scale, domain, unit and reversal. */
  describeValueAxis(): string {
    const chart = this as unknown as BarChartHost;
    const axis = this.valueAxis ?? {};
    if (axis.ariaDescription) return axis.ariaDescription;
    const type = axis.type ?? 'linear';
    const kind =
      type === 'log'
        ? 'logarithmic base 10'
        : type === 'linear'
          ? 'linear'
          : type;
    const say = axis.ariaTickFormatter ?? ((v: number) => formatValue(chart, v));
    const [min, max] = chart.domainNow;
    const unit = axis.title ? ` ${axis.title}` : '';
    const parts = [`Value axis, ${kind}, ${say(min)} to ${say(max)}${unit}.`];
    for (const b of axis.breaks ?? [])
      parts.push(`Scale break ${say(b.from)} to ${say(b.to)}.`);
    if (axis.reverse) parts.push('Reversed.');
    return parts.join(' ');
  }
}
