/** The size of the description panel and whether it is collapsed. */
import { devWarn } from '../../base/dev-warn.js';
import type { GridContext } from './features/grid.js';
import type { WarPropertyGrid } from './war-property-grid.js';

interface PanelState {
  /** What the user chose, in pixels. */
  size?: number;
  /** The `size` option the choice was made over. */
  option?: unknown;
  isCollapsed: boolean;
}

const states = new WeakMap<WarPropertyGrid, PanelState>();

/** What is kept of the panel of one grid. */
export function getPanelState(host: WarPropertyGrid): PanelState {
  let state = states.get(host);
  if (!state) states.set(host, (state = { isCollapsed: false }));
  const option = host.descriptionPanel?.size;
  // A new configured size takes the place of the one the user chose.
  if (!Object.is(state.option, option)) {
    state.option = option;
    delete state.size;
  }
  return state;
}

/** True when the panel is shown as its bar alone. */
export const isPanelCollapsed = (host: WarPropertyGrid): boolean =>
  host.descriptionPanel?.collapsible === true &&
  (host.descriptionPanel.collapsed ?? getPanelState(host).isCollapsed);

/** Asks for one state; with `collapsed` set, the app decides. */
export function setPanelCollapsed(
  { host, emit }: GridContext,
  isCollapsed: boolean,
): void {
  if (isPanelCollapsed(host) === isCollapsed) return;
  if (host.descriptionPanel?.collapsed === undefined)
    getPanelState(host).isCollapsed = isCollapsed;
  emit('description-panel-collapsed-change', { collapsed: isCollapsed });
  host.requestUpdate();
}

/** Pixels of a number, `"120px"` or `"30%"` of the grid. */
function parseSize(
  value: number | string | undefined,
  total: number,
): number | undefined {
  const isText = typeof value === 'string';
  const number = isText ? Number.parseFloat(value) : value;
  if (number === undefined || Number.isNaN(number)) return undefined;
  if (!isText) return number;
  return value.trim().endsWith('%') ? (total * number) / 100 : number;
}

export interface PanelSizes {
  readonly size: number;
  readonly min: number;
  readonly max: number;
  /** The configured size, which a double click goes back to. */
  readonly unset: number;
}

/** The size within its limits; `minSize` wins over a smaller `maxSize`. */
export function getPanelSizes(host: WarPropertyGrid): PanelSizes {
  const options = host.descriptionPanel ?? {};
  const isBeside = host.helpPanelPosition === 'right';
  const box = host.getBoundingClientRect();
  const total = isBeside ? box.width : box.height;
  const min = parseSize(options.minSize, total) ?? (isBeside ? 120 : 40);
  let max = parseSize(options.maxSize, total) ?? (isBeside ? 480 : 400);
  if (min > max) {
    devWarn(host.localName, 'descriptionPanel.minSize is over maxSize.');
    max = min;
  }
  const clamp = (value: number) =>
    Math.round(Math.max(min, Math.min(value, max)));
  const unset = clamp(parseSize(options.size, total) ?? (isBeside ? 240 : 76));
  const chosen = getPanelState(host).size;
  return {
    size: chosen === undefined ? unset : clamp(chosen),
    min,
    max,
    unset,
  };
}
