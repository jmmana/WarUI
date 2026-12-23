// Internal state and controllers of the chart.
import { BarChartStore } from './bar-chart-store.js';
import { type DataDiagnostic } from './bar-chart-data.js';
import { Morph, type SeriesType as WarBarChartSeriesType } from './bar-chart-morph.js';
import { type Encoded } from './bar-chart-conditional.js';
import { type LimitHit } from './bar-chart-safety.js';
import { ZoomController } from './bar-chart-zoom.js';
import type { PluginRunner } from './bar-chart-plugins.js';
import type { ComboController } from './bar-chart-combo.js';
import type { renderSparkline } from './bar-chart-sparkline.js';
import type { AccessController } from './bar-chart-access.js';
import type { AdaptController } from './bar-chart-adapt.js';
import type { LookController } from './bar-chart-look.js';
import type { StateController } from './bar-chart-state-control.js';
import type { ToolbarController } from './bar-chart-toolbar.js';
import { DrillController } from './bar-chart-drill.js';
import { type BarShape } from './bar-chart-layout.js';
import type { WarBarChartRow } from './bar-chart-types.js';
import { createZoomHost } from './bar-chart-hosts-view.js';
import { createDrillHost } from './bar-chart-hosts-drill.js';
import type { BarChartHost } from './bar-chart-host.js';
import { createInstanceId } from './bar-chart-element-data.js';

/** Internal state and controllers of the chart. */
export class BarChartControllers extends BarChartStore {
  protected labelsReported = '';

  protected anchor: string | undefined;

  protected timer: ReturnType<typeof setTimeout> | undefined;

  protected tooltipShown = '';

  protected readonly instance = createInstanceId();

  protected shapes: BarShape[] = [];

  protected rows: WarBarChartRow[] = [];

  protected items: BarChartHost['series'] = [];

  protected warnings: unknown[] = [];

  protected diagnostics: DataDiagnostic[] = [];

  protected warned = '';

  protected inputRows = 0;

  protected limitHits: LimitHit[] = [];

  protected limited = '';

  protected observer: ResizeObserver | undefined;

  protected styles_ = new Map<string, Encoded>();

  protected moving = 0;

  protected degraded = 0;

  protected motionStart = (): void => {
    if (this.moving++ === 0) (this as unknown as BarChartHost).emit('animation-start', {});
  };

  protected motionEnd = (): void => {
    if (this.moving > 0 && --this.moving === 0) (this as unknown as BarChartHost).emit('animation-end', {});
  };

  protected exports = new Map<string, AbortController>();

  protected exportSerial = 0;

  protected tools?: ToolbarController;

  protected store?: StateController;

  protected startOrientation?: 'vertical' | 'horizontal';

  protected startTable = false;

  protected toolsReported = '';

  /** Resolves when the lazy toolbar and state parts are ready. */
  featuresReady: Promise<void> = Promise.resolve();

  protected loadingTools = false;

  protected loadingState = false;

  protected morph = new Morph();

  protected typesNow: WarBarChartSeriesType[] | undefined;

  protected runner?: PluginRunner;

  protected overlays?: ComboController;

  protected spark?: typeof renderSparkline;

  protected look?: LookController;

  protected access?: AccessController;

  protected adapt?: AdaptController;

  protected requested = new Set<string>();

  /** Lazy features whose load failed; the chart draws without them and offers Retry. */
  protected failedParts = new Set<string>();

  protected scaleOf?: (value: number) => number;

  protected plotBox = { x: 0, y: 0, width: 0, height: 0 };

  protected domainOverride: [number, number] | undefined;

  protected domainHeld: [number, number] | undefined;

  protected domainAnim:
    | { ms: number; ratio: number; origin: number; horizontal: boolean }
    | undefined;

  protected domainReason = 'data';

  protected domainNow: [number, number] = [0, 0];

  protected domainTicks: number[] = [];

  protected domainReported = '';

  protected initialOptions = new Map<string, unknown>();

  protected held = false;

  protected allRows: WarBarChartRow[] = [];

  protected readonly zoomer = new ZoomController(createZoomHost((this as unknown as BarChartHost)));

  protected readonly driller = new DrillController(createDrillHost((this as unknown as BarChartHost)));

  protected missingKeys = new Set<string>();

  protected layoutRun = 0;

  protected portalContent: unknown;

  protected portalHost: HTMLElement | undefined;
}
