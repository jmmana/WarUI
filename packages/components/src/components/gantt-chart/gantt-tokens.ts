/** Sizes from CSS tokens, `density` and the screen: the layout follows them. */
import type { ReactiveController } from 'lit';
import { measureViewport } from './gantt-viewport.js';
import type { WarGanttChart } from './war-gantt-chart.js';

/** The row height of the chart when nobody chose one. */
const DEFAULT_ROW = 36;
const DENSITY_ROWS = { compact: 28, standard: 36, comfortable: 44 };
const DENSITY_TIERS = { compact: 20, standard: 24, comfortable: 28 };

const probes = new WeakMap<WarGanttChart, HTMLElement>();

/** The row height a token or `density` asks for; 0 without them. */
export function getThemeRow(host: WarGanttChart): number {
  // The `rowHeight` option wins over the theme.
  if (host.rowHeight !== DEFAULT_ROW || host.hasAttribute('row-height'))
    return 0;
  const token = probes.get(host)?.offsetHeight ?? 0;
  const { density } = host.layout ?? {};
  return token || (density ? (DENSITY_ROWS[density] ?? 0) : 0);
}

/** A height on a whole number of device pixels, when asked. */
export function getSnapped(host: WarGanttChart, height: number): number {
  if (!host.layout?.pixelSnapping) return height;
  const ratio = globalThis.devicePixelRatio || 1;
  return Math.round(height * ratio) / ratio;
}

/** Draws again when the screen changes its pixel ratio. */
function createRatioWatch(host: WarGanttChart) {
  let query: MediaQueryList | undefined;
  const stop = () => query?.removeEventListener('change', handle);
  const start = () => {
    stop();
    query = globalThis.matchMedia?.(
      `(resolution: ${globalThis.devicePixelRatio}dppx)`,
    );
    query?.addEventListener('change', handle);
  };
  function handle() {
    start();
    measureViewport(host);
    host.requestUpdate();
    host.onDevicePixelRatioChange?.({ ratio: globalThis.devicePixelRatio });
  }
  return { start, stop };
}

/** A hidden box as tall as the row token and as wide as the tier token. */
function createProbe(host: WarGanttChart): HTMLElement {
  const probe = document.createElement('div');
  probe.className = 'token-probe';
  probe.setAttribute('aria-hidden', 'true');
  host.renderRoot.append(probe);
  probes.set(host, probe);
  return probe;
}

/** Follows the tokens, `density` and the pixel ratio. */
export function createTokenController(host: WarGanttChart): ReactiveController {
  const ratio = createRatioWatch(host);
  let observer: ResizeObserver | undefined;
  return {
    hostConnected: () => {
      ratio.start();
      observer ??= globalThis.ResizeObserver
        ? new ResizeObserver(() => host.requestUpdate())
        : undefined;
      observer?.observe(probes.get(host) ?? createProbe(host));
    },
    hostDisconnected: () => {
      ratio.stop();
      observer?.disconnect();
    },
    hostUpdated: () => {
      const { density } = host.layout ?? {};
      const tier = density ? DENSITY_TIERS[density] : undefined;
      if (tier) host.style.setProperty('--tier-density', `${tier}px`);
      else host.style.removeProperty('--tier-density');
    },
  };
}
