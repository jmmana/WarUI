import type { WarLineChartZoomMethods as Zoom } from './line-chart-zoom-types.js';
import type { DrawnLine } from './line-chart-host-types.js';
import { DATA_KEYS } from './line-chart-constants.js';
import type { PropertyValues, TemplateResult } from 'lit';
import { LineChartPropertiesBase } from './line-chart-base-properties.js';
import { WarElement } from '../../base/war-element.js';
import {
  applyResizeObserver,
  applyResizeUnobserve,
  renderCanvas,
} from './line-chart-layout.js';
import { applyUpdateChanges } from './line-chart-update.js';
import { handleFirstPaint } from './line-chart-first-paint.js';
import { defineWarElement } from '../../base/registration.js';
import { devWarn } from '../../base/dev-warn.js';
import { getAccessibleName } from './line-chart-label-text.js';
import type { LineChartHost } from './line-chart-host.js';
import { hasPartsInUse } from './line-chart-records.js';
import { applyLinePart, getLinePart, lineParts } from './line-chart-parts.js';
import { en as lineChartEnglish } from '@warlockcode/warui-core/i18n/messages/line-chart';
import { lineChartStyles } from './line-chart-styles.js';
import { registerMessages } from '../../base/messages.js';
import { render } from './line-chart-template.js';

export type * from './line-chart-types.js';
export type * from './line-chart-position-types.js';
export type * from './line-chart-a11y-types.js';

registerMessages('line-chart', 'en', lineChartEnglish);

/**
 * Line chart for one category field and one or more measure fields; takes the same data as `war-bar-chart`.
 * @tag war-line-chart
 *
 * @fires war-render-complete - New data is on screen; detail has `duration` (ms) and `renderer`.
 * @fires war-crossover - A fill between two series; detail has `seriesId`, `targetId` and `positions`.
 * @fires war-series-focus - With `emphasis`, the series in focus changed; detail has `seriesId`, or null.
 * @fires war-band-hover - Pointer or keyboard moved to another point of a banded series; detail has `seriesId`, `x`, `center`, `low`, `high` and `intervals`.
 * @fires war-legend-toggle - A series was shown or hidden from the legend or `setSeriesVisibility`; detail has `seriesId` and `visible`.
 * @fires war-resize - The size changed; detail has `oldSize` and `size`.
 * @fires war-animation-start - Detail has `duration` (0 when animation is off).
 * @fires war-animation-end - Detail has `duration`.
 * @fires war-a11y-warning - Detail has `code` (`missing-name`).
 * @fires war-axis-domain-change - A value axis ends somewhere else; detail has `axis`, `min`, `max` and `source`.
 * @fires war-data-issue - Detail has `issues`.
 * @fires war-series-state-change - Detail has `seriesId` and `state`.
 * @fires war-curve-change - Detail has `seriesId`, `from` and `to`.
 * @fires war-viewport-change - The window of the x axis moved; detail has `source`, `x`, `min`, `max`, `viewport` and `previous`.
 * @fires war-viewport-change-start - A zoom or pan began; same detail.
 * @fires war-viewport-change-end - It ended; `previous` is the window before it.
 * @fires war-zoom-reset - A reset restored the window.
 * @fires war-preset-select - A range button was pressed: `{ label }`.
 * @fires war-zoom-limit - A zoom arrived at a range limit; detail has `limit`, `min` or `max`.
 * @fires war-pan-start - A drag began to move the window; detail has `x`, `min`, `max` and `viewport`.
 * @fires war-pan - A drag moved it; same detail.
 * @fires war-pan-end - The drag was released; same detail.
 * @fires war-box-zoom - A dragged band zoomed; detail has `pixels`, `x`, `min`, `max` and `viewport`.
 * @csspart navigator-mask - The dimmed sides of the navigator.
 * @csspart navigator-window - The window of the navigator.
 * @csspart navigator-handle - Its two grips.
 * @csspart svg - The drawing.
 * @csspart zoom-box - The band dragged by `zoom.box`.
 * @csspart line - Each series line.
 * @csspart axis - The axis labels.
 * @csspart tooltip - The shared tooltip.
 * @csspart legend - The legend.
 * @csspart legend-band - A legend entry of a labelled band.
 * @csspart interval-keys - The levels of `intervals`.
 * @csspart range-handle - The start of an `xRange`.
 * @csspart flow-toggle - The button that pauses flowing dashes.
 * @csspart legend-scale - A `valueLegend` scale.
 */
export class WarLineChart extends LineChartPropertiesBase {
  static override styles = [WarElement.styles, ...lineChartStyles];
  private isWarned = false;
  private started = 0;
  private unsubscribe: (() => void) | undefined;
  /** The lines as drawn before a curve change. */
  private drawn: DrawnLine[] = [];

  /** Restores the window a reset shows, as the "Reset zoom" button does. */
  declare readonly resetZoom: () => Promise<void>;
  /** Shows a window of the x axis. Calls before the first render wait for it. */
  declare readonly setViewport: Zoom['setViewport'];
  /** The window shown; undefined before there is one. */
  declare readonly getViewport: Zoom['getViewport'];
  /** More than 1 zooms in, around the middle. */
  declare readonly zoomBy: Zoom['zoomBy'];
  /** Categories, or milliseconds on a time axis; positive moves on. */
  declare readonly panBy: Zoom['panBy'];
  /** Fits a range, or the values of some series. */
  declare readonly fitTo: Zoom['fitTo'];

  protected override shouldUpdate(): boolean {
    return handleFirstPaint(this as unknown as LineChartHost);
  }

  override willUpdate(changed: PropertyValues): void {
    this.started = performance.now();
    // Not on the server, where nothing is drawn yet.
    if (
      this.hasUpdated &&
      !this.drawn.length &&
      (changed.has('curve') || changed.has('series'))
    )
      this.drawn = Array.from(
        this.renderRoot.querySelectorAll<SVGElement>('[data-curve]'),
        (g) => [
          g.dataset.series,
          g.dataset.curve,
          g.querySelector('.line')?.getAttribute('d'),
        ],
      );
    return applyUpdateChanges(this as unknown as LineChartHost, changed);
  }

  protected override getUpdateComplete(): Promise<boolean> {
    const host = this as unknown as LineChartHost;
    const done = super.getUpdateComplete();
    if (!hasPartsInUse(host)) return done;
    return done.then((ok) =>
      host.partLoads.size
        ? Promise.all(host.partLoads).then(() => this.getUpdateComplete())
        : ok,
    );
  }

  override connectedCallback(): void {
    super.connectedCallback();
    applyResizeObserver(this as unknown as LineChartHost);
  }

  override disconnectedCallback(): void {
    applyResizeUnobserve(this as unknown as LineChartHost);
    this.unsubscribe?.();
    this.unsubscribe = undefined;
    super.disconnectedCallback();
  }

  /** Reports and animates new curves, with the code that draws them. */
  private applyCurve(): void {
    const old = this.drawn;
    const host = this as unknown as LineChartHost;
    const isChanged = old.some(([id, curve]) =>
      host.resolved.series.some((s) => s.id === id && s.curve !== curve),
    );
    const curves = isChanged ? getLinePart(host, 'curves') : undefined;
    if (isChanged && !curves) return;
    curves?.applyCurveMorph(host, old);
    this.drawn = [];
  }

  /** Reports how long it took to put new data, or another renderer, on screen. */
  private emitRender(changed: PropertyValues): void {
    const isDrawn =
      changed.has('renderer') || DATA_KEYS.some((k) => changed.has(k));
    if (!isDrawn || (this as unknown as LineChartHost).isDataPending) return;
    const start = this.started;
    void this.updateComplete.then(() =>
      this.emit('render-complete', {
        duration: performance.now() - start,
        renderer: this.renderer ?? 'svg',
      }),
    );
  }

  /** Reports the animation and the data issues of an update that drew new data. */
  private emitData(changed: PropertyValues): void {
    const host = this as unknown as LineChartHost;
    // Nothing to report while the code that reads the data is downloading.
    const dataChanged =
      !host.isDataPending &&
      (DATA_KEYS.some((k) => changed.has(k)) || changed.size === 0);
    if (dataChanged) {
      const duration = host.animated ? host.duration : 0;
      this.emit('animation-start', { duration });
      if (duration === 0) this.emit('animation-end', { duration });
      else
        setTimeout(
          () => this.isConnected && this.emit('animation-end', { duration }),
          duration,
        );
      if (this.resolved.issues.length) {
        this.emit('data-issue', { issues: this.resolved.issues });
        for (const issue of this.resolved.issues)
          if (!issue.isSaid) devWarn('war-line-chart', issue.message);
      }
    }
  }

  override updated(changed: PropertyValues): void {
    const host = this as unknown as LineChartHost;
    renderCanvas(this as unknown as LineChartHost);
    lineParts.area?.renderFillEffects(host);
    this.style.setProperty(
      '--war-linechart-duration',
      `${host.animated ? host.duration : 0}ms`,
    );
    if (changed.has('source')) void this.reload();
    this.toggleAttribute('data-fill-height', this.height === '100%');
    if (this.theme === 'light' || this.theme === 'dark')
      this.setAttribute('data-war-theme', this.theme);
    else if (changed.has('theme')) this.removeAttribute('data-war-theme');
    if (
      changed.has('autoResize') &&
      this.hasUpdated &&
      changed.get('autoResize') !== undefined
    )
      applyResizeObserver(this as unknown as LineChartHost);
    this.applyCurve();
    this.emitData(changed);
    this.emitRender(changed);
    const name = getAccessibleName(this as unknown as LineChartHost);
    if (
      !name &&
      this.accessibility?.enabled !== false &&
      !this.isWarned
    ) {
      this.isWarned = true;
      this.emit('a11y-warning', { code: 'missing-name' });
      devWarn('war-line-chart', 'set `label`.');
    } else if (name) this.isWarned = false;
  }

  override render(): TemplateResult {
    return render(this as unknown as LineChartHost);
  }
}

// On the element from the start: a call waits for the zoom code and a window.
for (const name of 'resetZoom setViewport getViewport zoomBy panBy fitTo'.split(
  ' ',
))
  (WarLineChart.prototype as unknown as Record<string, unknown>)[name] =
    function (this: LineChartHost, ...args: unknown[]) {
      let answer: unknown;
      // Runs at once when the code is here, so `getViewport` can answer.
      const done = applyLinePart(this, 'zoom', (part) => {
        answer = part.applyZoomCall(this, name, args);
      });
      return name[0] === 'g' ? answer : done;
    };

defineWarElement('line-chart', WarLineChart);

declare global {
  interface HTMLElementTagNameMap {
    'war-line-chart': WarLineChart;
  }
}
