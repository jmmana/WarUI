import type {
  WarLineChartA11y,
  WarLineChartCrosshair,
  WarLineChartDefaults,
  WarLineChartPlot,
  WarLineChartSeriesEmphasis,
} from './line-chart-fill-types.js';
import type {
  WarLineChartViewport,
  WarLineChartZoom,
} from './line-chart-zoom-types.js';
import type { LineMarkerPos } from './line-chart-marker-core.js';
import type { LineShaped } from './line-chart-data.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import type { WarLineChart } from './war-line-chart.js';

/** Private members of WarLineChart that the split files use. */
export interface LineChartInternals {
  active: number | undefined;
  announcement: string;
  dimmedIds: ReadonlySet<string> | undefined;
  emphasized: string | undefined;
  emphasis: WarLineChartSeriesEmphasis | undefined;
  crosshair: WarLineChartCrosshair | undefined;
  a11y: WarLineChartA11y | undefined;
  defaults: WarLineChartDefaults | undefined;
  isDataPending: boolean;
  isPainted: boolean;
  failedParts: Set<string>;
  /** The value domain held by `getAxis('y').setDomain()`. */
  domainHeld?: readonly [number, number];
  /** The same of `y2`, held by a zoom. */
  domain2Held?: readonly [number, number];
  isResolveForced: boolean;
  hiddenIds: ReadonlySet<string>;
  keySeries: string | undefined;
  lastInput: unknown;
  lastVersion: unknown;
  localize: LocalizeController;
  markPos: LineMarkerPos[];
  measured: { width: number; height: number };
  observer: ResizeObserver | undefined;
  handleEnter: () => void;
  handleClick: (event: MouseEvent) => void;
  handleKey: (event: KeyboardEvent) => void;
  handleLeave: () => void;
  handleMove: (event: PointerEvent) => void;
  partLoads: Set<Promise<void>>;
  pending: unknown[] | undefined;
  pendingTimer: ReturnType<typeof setTimeout> | undefined;
  plot: WarLineChartPlot | undefined;
  plotBox: { left: number; top: number; width: number; height: number };
  selectedKeys: ReadonlySet<string>;
  shaped: LineShaped | undefined;
  sourceState: {
    status: 'idle' | 'loading' | 'error' | 'ready';
    error?: unknown;
  };
  sourceToken: number;
  zoom: WarLineChartZoom | undefined;
  viewport: WarLineChartViewport | undefined;
  uid: string;
  unsubscribe: (() => void) | undefined;
  version: number;
  visibilityBefore: Set<string> | undefined;
  readonly animated: boolean;
  readonly chartHeight: number;
  readonly chartWidth: number;
  direction: 'ltr' | 'rtl';
  readonly duration: number;
  emit: <T>(
    name: string,
    detail: T,
    options?: { cancelable?: boolean | undefined },
  ) => boolean;
  readonly keyboard: boolean;
  readonly legendVisible: boolean;
  readonly tooltipMode: 'shared' | 'none';
}

/** WarLineChart as the split files see it: its public members plus LineChartInternals. */
export type LineChartHost = Pick<WarLineChart, keyof WarLineChart> &
  LineChartInternals;

/** A line as drawn before a curve change: its series, curve and path. */
export type DrawnLine = readonly [
  series: string | undefined,
  curve: string | undefined,
  d: string | null | undefined,
];
