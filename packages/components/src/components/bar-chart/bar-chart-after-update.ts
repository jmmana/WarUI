// Events and attributes applied after a render.
import { degradeTier } from './bar-chart-animation.js';
import { barPlugins } from './bar-chart-registry.js';
import { applyMotion } from './bar-chart-motion-apply.js';
import { applyDomainTransition } from './bar-chart-motion-morph.js';
import { resolveWarnings } from './bar-chart-config-checks.js';
import { getZoomOptions } from './bar-chart-hosts-view.js';
import { setSelectedKeys, getSelectionKey } from './bar-chart-selection.js';
import type { BarChartHost } from './bar-chart-host.js';

/** Applies the plugins of the chart. */
export function applyPlugins(chart: BarChartHost): void {
  if (!chart.runner) return;
  const options = chart.pluginOptions ?? {};
  const descriptions: string[] = [];
  const plugins = [...barPlugins.values(), ...(chart.plugins ?? [])].filter(
    (plugin) => options[plugin.id] !== false,
  );
  chart.runner.run(
    plugins,
    (plugin) => ({
      chart: chart,
      options: { ...plugin.defaults, ...(options[plugin.id] || {}) },
      plot: { ...chart.plotBox },
      bars: chart.barList(),
      scale: (value) => chart.scaleOf?.(value) ?? 0,
      announce: (text) => chart.say(text),
      addDescription: (text) => descriptions.push(text),
    }),
    chart.renderRoot.querySelector('.plugin-layer'),
    {
      throw: chart.pluginErrorPolicy === 'throw',
      onError: (id, error) => chart.emit('plugin-error', { id, error }),
    },
  );
  const described = chart.renderRoot.querySelector('.plugin-summary');
  if (described) described.textContent = descriptions.join('. ');
}

/** Applies the test ids of the chart. */
export function applyTestIds(chart: BarChartHost): void {
  if (!chart.testId) return;
  const name = chart.testIdAttribute || 'data-testid';
  const mark = (selector: string, id: (node: Element) => string) => {
    for (const node of chart.renderRoot.querySelectorAll(selector))
      node.setAttribute(name, `${chart.testId}-${id(node)}`);
  };
  chart.setAttribute(name, chart.testId);
  const bars = new Map(chart.barList().map((bar) => [bar.id, bar]));
  mark('path.bar', (node) => {
    const bar = bars.get(node.getAttribute('data-id') ?? '');
    return `bar-${bar?.series}-${bar?.category}`;
  });
  mark('svg[part=svg]', () => 'plot');
  mark('.legend', () => 'legend');
  mark('.tooltip', () => 'tooltip');
  mark('table', () => 'table');
}

/** Reports the orientation switch of the chart. */
export function emitOrientationSwitch(chart: BarChartHost, previous: string | undefined): void {
  chart.emit('orientation-change', {
    previous: previous ?? 'vertical',
    next: chart.orientation ?? 'vertical',
  });
  const motion =
    chart.animation === false ? 0 : (chart.animation?.duration ?? 400);
  if (
    !motion ||
    globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  )
    return;
  for (const bar of chart.shadowRoot?.querySelectorAll('.bar') ?? [])
    chart.motion.play(bar, [{ opacity: 0.2 }, { opacity: 1 }], {
      duration: motion,
    });
}

/** Reports the render complete of the chart. */
export function emitRenderComplete(chart: BarChartHost): void {
  chart.dataset.renderState = 'complete';
  const duration = (globalThis.performance?.now() ?? 0) - chart.renderStart;
  chart.emit('render-complete', { bars: chart.shapes.length, duration });
  chart.onRenderComplete?.({ duration, elements: chart.shapes.length });
  chart.adapt?.rendered();
}

/** Syncs the toolbar state of the chart. */
export function syncToolbarState(chart: BarChartHost): void {
  const bar = typeof chart.toolbar === 'object' ? chart.toolbar : undefined;
  if (chart.toolbar && bar?.position === 'bottom')
    chart.dataset.toolbar = 'bottom';
  else delete chart.dataset.toolbar;
  if (chart.tools) {
    const state = JSON.stringify(chart.tools.state());
    if (state !== chart.toolsReported) {
      chart.toolsReported = state;
      chart.emit('toolbar-state-change', JSON.parse(state));
    }
  }
}

/** Applies the update motion of the chart. */
export function applyUpdateMotion(chart: BarChartHost): void {
  chart.toggleAttribute(
    'data-motion-always',
    getZoomOptions(chart)?.animation?.respectReducedMotion === false ||
      (Boolean(chart.driller.move) &&
        chart.drilldown?.transition?.respectReducedMotion === false),
  );
  chart.driller.move = undefined;
  chart.zoomJump = false;
  applyDomainTransition(chart);
  applyMotion(chart);
  if (chart.layoutIssues.length) resolveWarnings(chart);
}

/** Reports the degrade of the chart. */
export function emitDegrade(chart: BarChartHost): void {
  const tier = degradeTier(
    chart.shapes.length,
    (chart.animation || undefined)?.threshold,
  );
  if (tier !== chart.degraded) {
    chart.degraded = tier;
    if (tier)
      chart.emit('animation-degrade', { tier, count: chart.shapes.length });
  }
}

/** Reports the label layout of the chart. */
export function emitLabelLayout(chart: BarChartHost): void {
  const layoutKey = JSON.stringify(chart.labelLayout);
  if (layoutKey !== chart.labelsReported) {
    chart.labelsReported = layoutKey;
    if (chart.labelLayout.strategy)
      chart.emit('label-layout', { ...chart.labelLayout });
  }
}

/** Reports the data limits of the chart. */
export function emitDataLimits(chart: BarChartHost): void {
  const hit = JSON.stringify(chart.limitHits);
  if (hit !== chart.limited) {
    chart.limited = hit;
    if (chart.limitHits.length)
      chart.emit('limit-exceeded', { limits: chart.limitHits });
  }
  const warned = JSON.stringify(chart.warnings);
  if (warned !== chart.warned) {
    chart.warned = warned;
    if (chart.warnings.length)
      chart.emit('data-warning', { warnings: chart.warnings });
  }
}

/** Applies the selection prune of the chart. */
export function applySelectionPrune(chart: BarChartHost): void {
  if (!chart.interaction?.pruneSelection || !chart.selectedKeys.length) return;
  const known = new Set(chart.shapes.map((s) => getSelectionKey(chart, s)));
  const kept = chart.selectedKeys.filter((key) => known.has(key));
  if (kept.length !== chart.selectedKeys.length)
    queueMicrotask(() => setSelectedKeys(chart, kept));
}
