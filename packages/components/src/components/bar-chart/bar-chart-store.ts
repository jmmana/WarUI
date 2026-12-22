// Internal state of the chart.
import { BarChartStatics } from './bar-chart-statics.js';
import { type BrushRect } from './bar-chart-brush.js';
import { Motion } from './bar-chart-motion.js';
import { TouchGesture } from './bar-chart-touch.js';
import { DeprecationTracker, WarningHub } from './bar-chart-warnings.js';
import { RemoteController } from './bar-chart-remote.js';
import { type DataIssue, type TransformResult } from './bar-chart-pipeline.js';
import { type PlacedLabel } from './bar-chart-labels.js';
import { AnnotationController } from './bar-chart-annotation-control.js';
import { EditController } from './bar-chart-edit.js';
import { StreamController } from './bar-chart-stream.js';
import { PerfController } from './bar-chart-perf.js';
import { type BarShape } from './bar-chart-layout.js';
import type { WarBarChartViewport } from './bar-chart-types.js';
import { handleTouchPick, handleTouchAction } from './bar-chart-plot-events.js';
import { syncRatioWatch } from './bar-chart-config-checks.js';
import { createPerfHost, createStreamHost, createEditHost } from './bar-chart-hosts.js';
import { createAnnotationHost } from './bar-chart-hosts-view.js';
import type { BarChartHost } from './bar-chart-host.js';

/** Internal state of the chart. */
export class BarChartStore extends BarChartStatics {
  protected perf = new PerfController(createPerfHost((this as unknown as BarChartHost)));

  protected batch: Promise<void> | undefined;

  protected fetcher = new RemoteController({
    setData: (rows) => {
      this.data = rows;
    },
    emit: (name, detail) => void (this as unknown as BarChartHost).emit(name, detail),
  });

  protected ratioQuery: MediaQueryList | undefined;

  protected ratioWatch = (): void => {
    syncRatioWatch((this as unknown as BarChartHost));
    (this as unknown as BarChartHost).requestUpdate();
  };

  /** Last aggregation outcome. */
  protected aggregation_state = '';

  protected renderStart = 0;

  protected raisedSeries: number | undefined;

  protected motion = new Motion({
    clock: () => (this.animation ? this.animation.clock : undefined),
    reduced: () =>
      this.noAnimation ||
      globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ===
        true,
  });

  protected barClones = new Map<string, { node: SVGElement; shape: BarShape }>();

  protected labelMemory = new Map<
    string,
    { value: number; x: number; y: number }
  >();

  protected layoutIssues: { code: string; axes: string[] }[] = [];

  protected brushDrag:
    | { from: { x: number; y: number }; rect?: BrushRect; active: boolean }
    | undefined;

  protected brushing: BrushRect | undefined;

  protected suppressClick = false;

  protected zoomJump = false;

  protected pendingView: WarBarChartViewport | undefined;

  protected zoomKey = '';

  protected lastPointer: 'mouse' | 'touch' | 'pen' | 'keyboard' = 'mouse';

  protected gesture = new TouchGesture(
    {
      pick: (x, y) => handleTouchPick((this as unknown as BarChartHost), x, y)?.id,
      act: (action) => handleTouchAction((this as unknown as BarChartHost), action),
    },
    () => ({ ...this.touch, ...this.tooltipOptions?.touch }),
  );

  protected hub = new WarningHub();

  protected tracker = new DeprecationTracker();

  protected dataIssues: DataIssue[] = [];

  protected issuesKey = '';

  protected transformed: TransformResult | undefined;

  protected transformError = '';

  protected live = new StreamController(createStreamHost((this as unknown as BarChartHost)));

  protected editor = new EditController(createEditHost((this as unknown as BarChartHost)));

  protected notes = new AnnotationController(createAnnotationHost((this as unknown as BarChartHost)));

  protected modeKeys = new Set<string>();

  protected tooltipKeys: string[] = [];

  protected modeWarned = new Set<string>();

  protected placed: PlacedLabel[] = [];

  protected styleMemo = new Map<string, unknown>();

  protected identities = new WeakMap<object, number>();

  protected identitySerial = 0;

  protected styleMemoFor: unknown;

  protected stats = { callbackCalls: 0, memoHits: 0, styleTimeMs: 0, bars: 0 };

  protected labelLayout = { strategy: '', hidden: [] as number[] };
}
