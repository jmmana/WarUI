// Lazy modules loaded when a property needs them.
import { download } from './bar-chart-export.js';
import type { PluginRunner } from './bar-chart-plugins.js';
import { barPlugins } from './bar-chart-registry.js';
import type { ComboController, WarBarChartCombo } from './bar-chart-combo.js';
import type { renderSparkline } from './bar-chart-sparkline.js';
import type { AccessController } from './bar-chart-access.js';
import type { AdaptController } from './bar-chart-adapt.js';
import type { LookController } from './bar-chart-look.js';
import type { StateController } from './bar-chart-state-control.js';
import type { ToolbarController } from './bar-chart-toolbar.js';
import type { WarBarChartState, WarBarChartRow } from './bar-chart-types.js';
import { getSeriesList, getSeriesLabel } from './bar-chart-series-style.js';
import type { BarChartHost } from './bar-chart-host.js';

/** Prefix of internal ids; `idSeed` keeps it stable between renders. */
export function getUid(chart: BarChartHost): string {
  return chart.idSeed ? `war-bar-chart-${chart.idSeed}` : chart.instance;
}

/** Offers the chart image to the system share sheet, or downloads it. */
export async function applyExportShare(chart: BarChartHost, name: string): Promise<void> {
  const file = new File([await chart.toBlob('png')], name, {
    type: 'image/png',
  });
  if (navigator.canShare?.({ files: [file] }))
    await navigator.share({ files: [file], title: chart.label });
  else download(file, file.name);
}

/** Returns the export header of the chart. */
export function getExportHeader(chart: BarChartHost): string[] {
  return [
    String(chart.categoryKey),
    ...getSeriesList(chart).map((_, i) => getSeriesLabel(chart, i)),
  ];
}

/** Returns the export rows of the chart. */
export function getExportRows(chart: BarChartHost): WarBarChartRow[] {
  return chart.exportOptions?.scope === 'visible' ? chart.rows : chart.allRows;
}

/** `combo` plus an overlay for every series whose `type` is not `bar`. */
export function getComboConfig(chart: BarChartHost): WarBarChartCombo | undefined {
  const typed = (chart.series ?? []).flatMap((item, i) =>
    item.type && item.type !== 'bar' && typeof item.key === 'string'
      ? [
          {
            type: item.type,
            key: item.key,
            label: item.label ?? item.key,
            color: item.color,
            index: i,
          },
        ]
      : [],
  );
  if (!typed.length) return chart.combo;
  return {
    ...chart.combo,
    series: [
      ...(chart.combo?.series ?? []),
      ...typed.map((item) => ({
        type: item.type,
        key: item.key,
        label: item.label,
        color: item.color,
      })),
    ],
  };
}

/** Loads the once of the chart. */
export function loadOnce(chart: BarChartHost, name: string, wanted: unknown, load: () => Promise<void>, waits: Promise<unknown>[]): void {
  if (!wanted || chart.requested.has(name)) return;
  chart.requested.add(name);
  waits.push(load().then(() => chart.requestUpdate()));
}

/** Loads the features of the chart. */
export function loadFeatures(chart: BarChartHost): void {
  const waits: Promise<unknown>[] = [chart.featuresReady];
  loadDrawingModules(chart, waits);
  loadExperienceModules(chart, waits);
  loadToolModules(chart, waits);
  if (waits.length > 1)
    chart.featuresReady = Promise.all(waits).then(() => undefined);
}

/** Loads the drawing modules of the chart. */
export function loadDrawingModules(chart: BarChartHost, waits: Promise<unknown>[]): void {
  loadOnce(chart, 'plugins',
    chart.plugins?.length || barPlugins.size,
    () =>
      import('./bar-chart-plugins.js').then(({ PluginRunner }) => {
        chart.runner = new PluginRunner();
      }),
    waits,
  );
  loadOnce(chart, 'combo',
    getComboConfig(chart),
    () =>
      import('./bar-chart-combo.js').then(({ ComboController }) => {
        chart.overlays = new ComboController();
      }),
    waits,
  );
  loadOnce(chart, 'spark',
    chart.sparkline,
    () =>
      import('./bar-chart-sparkline.js').then(({ renderSparkline }) => {
        chart.spark = renderSparkline;
      }),
    waits,
  );
}

/** Loads the experience modules of the chart. */
export function loadExperienceModules(chart: BarChartHost, waits: Promise<unknown>[]): void {
  loadOnce(chart, 'look',
    chart.appearance,
    () =>
      import('./bar-chart-look.js').then(({ LookController }) => {
        chart.look = new LookController(chart as never);
        chart.look.apply();
      }),
    waits,
  );
  loadOnce(chart, 'access',
    chart.accessibility,
    () =>
      import('./bar-chart-access.js').then(({ AccessController }) => {
        chart.access = new AccessController(chart as never);
      }),
    waits,
  );
  loadOnce(chart, 'adapt',
    chart.responsive,
    () =>
      import('./bar-chart-adapt.js').then(({ AdaptController }) => {
        chart.adapt = new AdaptController(chart as never);
      }),
    waits,
  );
}

/** Loads the tool modules of the chart. */
export function loadToolModules(chart: BarChartHost, waits: Promise<unknown>[]): void {
  if (
    !chart.tools &&
    !chart.loadingTools &&
    (chart.toolbar || chart.contextMenu)
  ) {
    chart.loadingTools = true;
    waits.push(
      import('./bar-chart-toolbar.js').then(({ ToolbarController }) => {
        chart.tools = new ToolbarController(chart as never);
        chart.requestUpdate();
      }),
    );
  }
  if (!chart.store && !chart.loadingState && chart.stateOptions) {
    chart.loadingState = true;
    waits.push(
      import('./bar-chart-state-control.js').then(({ StateController }) => {
        chart.store = new StateController(createStateHost(chart));
        return chart.store.start();
      }),
    );
  }
}

/** Creates the state host of the chart. */
export function createStateHost(chart: BarChartHost) {
  const current = () => chart;
  return {
    get stateOptions() {
      return current().stateOptions;
    },
    get updateComplete() {
      return current().updateComplete;
    },
    getState: () => chart.getState(),
    setState: (state: WarBarChartState) => chart.setState(state),
    emit: (name: string, detail: unknown) => chart.emit(name, detail),
    say: (text: string) => (chart.notice = text),
    toggleAttribute: (name: string, force?: boolean) =>
      chart.toggleAttribute(name, force),
  };
}
