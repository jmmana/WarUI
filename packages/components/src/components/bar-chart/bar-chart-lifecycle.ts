// Lit lifecycle of the chart.
import { BarChartApiSelection } from './bar-chart-api-selection.js';
import { type PropertyValues } from 'lit';
import { paintContrast } from './bar-chart-labels.js';
import { joinLinks, leaveLinks } from './bar-chart-interaction.js';
import { isTouchConfigured } from './bar-chart-plot-events.js';
import { applyTooltipPlacement, syncPortal, emitTooltipState } from './bar-chart-tooltip-place.js';
import { computeProcessedData } from './bar-chart-data-process.js';
import { applyDataLimits, applyRowOrder, applyRowWindow, applyHiddenDefaults } from './bar-chart-data-window.js';
import { applyMorph } from './bar-chart-motion-morph.js';
import { emitRenderComplete, syncToolbarState, applyUpdateMotion, emitDegrade, emitLabelLayout, emitDataLimits, applySelectionPrune, emitOrientationSwitch, applyPlugins, applyTestIds } from './bar-chart-after-update.js';
import { resolveWarnings, syncRatioWatch } from './bar-chart-config-checks.js';
import { loadFeatures } from './bar-chart-feature-load.js';
import { loadPaintFeatures } from '../../base/paint-features.js';
import { PAINT_FEATURES } from './bar-chart-feature-gate.js';
import { getLegendOptions } from './bar-chart-selection.js';
import type { BarChartHost } from './bar-chart-host.js';

/** Lit lifecycle of the chart. */
export class BarChartLifecycle extends BarChartApiSelection {
  protected override scheduleUpdate(): void | Promise<unknown> {
    const chart = this as unknown as BarChartHost;
    const hold = loadPaintFeatures(this, PAINT_FEATURES, chart.failedParts);
    if (hold) return hold.then(() => this.scheduleUpdate());
    if (
      this.animation &&
      this.animation.interrupt === 'queue' &&
      chart.moving > 0
    )
      return new Promise<void>((done) =>
        chart.addEventListener('war-animation-end', () => done(), {
          once: true,
        }),
      ).then(() => super.scheduleUpdate());
    const wait =
      chart.batch ??
      (this.performance?.renderScheduling === 'raf'
        ? new Promise<unknown>((done) => requestAnimationFrame(done))
        : undefined);
    if (!wait) return super.scheduleUpdate();
    return wait.then(() => {
      if (this.isUpdatePending) void super.scheduleUpdate();
    });
  }

  protected override shouldUpdate(): boolean {
    const chart = this as unknown as BarChartHost;
    return !chart.held;
  }

  override connectedCallback(): void {
    const chart = this as unknown as BarChartHost;
    super.connectedCallback();
    chart.live.attach();
    joinLinks(chart);
    syncRatioWatch(chart);
    if (typeof ResizeObserver === 'undefined') return;
    chart.observer = new ResizeObserver(([entry]) => {
      const width = Math.round(entry?.contentRect.width ?? 0);
      if (width === chart.measured) return;
      const commit = () => {
        chart.measured = width;
        this.emit('resize', { width });
      };
      if (chart.adapt && chart.measured) chart.adapt.resize(width, commit);
      else commit();
    });
    chart.observer.observe(chart);
  }

  override disconnectedCallback(): void {
    const chart = this as unknown as BarChartHost;
    chart.portalHost?.remove();
    chart.portalHost = undefined;
    chart.ratioQuery?.removeEventListener('change', chart.ratioWatch);
    chart.observer?.disconnect();
    chart.live.detach();
    leaveLinks(chart);
    chart.store?.stop();
    chart.tools?.destroy();
    chart.look?.destroy();
    chart.access?.destroy();
    chart.adapt?.destroy();
    clearTimeout(chart.timer);
    chart.perf.stop();
    super.disconnectedCallback();
  }

  protected override willUpdate(changed: PropertyValues): void {
    const chart = this as unknown as BarChartHost;
    if (!this.hasUpdated) {
      chart.startOrientation = this.orientation;
      chart.startTable = this.showDataTable;
    }
    if (
      this.hasUpdated &&
      this.animation &&
      this.animation.interrupt === 'snap'
    )
      chart.finishAnimations();
    if (changed.has('barRadius') && !this.cornerRadius && this.barRadius)
      this.cornerRadius = this.barRadius;
    resolveWarnings(chart);
    chart.renderStart = globalThis.performance?.now() ?? 0;
    loadFeatures(chart);
    if (changed.has('remote')) chart.fetcher.configure(this.remote);
    chart.look?.apply();
    if (changed.has('stateOptions')) void chart.store?.optionsChanged();
    chart.perf.start();
    chart.editor.seed();
    if (changed.has('data') || changed.has('series')) chart.hovered = undefined;
    if (changed.has('data') && chart.driller.depth) chart.driller.refresh();
    const { rows, series, warnings, diagnostics } = applyDataLimits(chart, computeProcessedData(chart),
    );
    applyRowOrder(chart, rows);
    applyRowWindow(chart, rows);
    chart.items = series;
    chart.warnings = warnings;
    chart.diagnostics = diagnostics;
    applyHiddenDefaults(chart, series, changed);
  }

  /** Moves the tooltip under the bar top when it does not fit above it. */
  protected override updated(changed: PropertyValues): void {
    const chart = this as unknown as BarChartHost;
    const before = changed.get('orientation') as string | undefined;
    if (
      changed.has('orientation') &&
      this.hasUpdated &&
      before !== this.orientation &&
      this.dataset.renderState
    )
      emitOrientationSwitch(chart, before);
    chart.store?.check();
    applyMorph(chart);
    chart.access?.rendered();
    this.toggleAttribute('data-sparkline', Boolean(this.sparkline));
    this.toggleAttribute(
      'data-touch-scrub',
      isTouchConfigured(chart) && chart.gesture.blocksScroll,
    );
    applyPlugins(chart);
    applyTestIds(chart);
    emitRenderComplete(chart);
    syncToolbarState(chart);
    syncPortal(chart);
    applyUpdateMotion(chart);
    chart.live.sync();
    chart.live.slide();
    chart.perf.finish();
    emitDegrade(chart);
    emitLabelLayout(chart);
    applySelectionPrune(chart);
    emitTooltipState(chart);
    applyTooltipPlacement(chart);
    const position = this.legend && getLegendOptions(chart).position;
    if (position) this.dataset.legend = position;
    else delete this.dataset.legend;
    paintContrast(
      this.renderRoot,
      this.dataLabels?.contrastTarget ?? this.dataLabels?.minContrastRatio,
    );
    emitDataLimits(chart);
  }
}
