/** A framework-free transfer list: state plus prop getters, no CSS or markup. */
import {
  createHeadlessContext,
  getHeadlessList,
  getHeadlessState,
  moveHeadlessKeys,
  toggleHeadlessSelection,
  type HeadlessContext,
} from './transfer-headless-state.js';
import {
  getHeadlessItemProps,
  getHeadlessListProps,
  getHeadlessLiveRegionProps,
  getHeadlessPanelProps,
  getHeadlessRootProps,
  getHeadlessSearchProps,
  getHeadlessMoveButtonProps,
} from './transfer-headless-props.js';

export interface HeadlessItem {
  key: string | number;
  label: string;
  disabled?: boolean;
}
export interface HeadlessOptions {
  items: readonly HeadlessItem[];
  defaultValue?: ReadonlyArray<string | number>;
  onValueChange?: (value: Array<string | number>) => void;
}
export interface HeadlessState {
  source: HeadlessItem[];
  target: HeadlessItem[];
  selection: { source: Array<string | number>; target: Array<string | number> };
  focused: { source?: string | number; target?: string | number };
}
type Side = 'source' | 'target';
type Props = Record<string, unknown>;

type Handler = (e: {
  key?: string;
  defaultPrevented?: boolean;
  preventDefault(): void;
}) => void;
/** Composes handlers; a consumer preventDefault suppresses the built-in one. */
function headlessMerge(...parts: Props[]): Props {
  const out: Props = {};
  for (const p of parts)
    for (const [k, v] of Object.entries(p)) {
      const prev = out[k];
      if (
        /^on[A-Z]/.test(k) &&
        typeof v === 'function' &&
        typeof prev === 'function'
      ) {
        const first = prev as Handler;
        const second = v as Handler;
        out[k] = (e: Parameters<Handler>[0]) => {
          first(e);
          if (!e.defaultPrevented) second(e);
        };
      } else out[k] = v;
    }
  return out;
}

export function createTransferList(options: HeadlessOptions) {
  const ctx = createHeadlessContext(options);
  const toggle = (side: Side, key: string | number): void =>
    toggleHeadlessSelection(ctx, side, key);
  const move = (from: Side, all = false): Array<string | number> =>
    moveHeadlessKeys(ctx, from, all);
  const api = {
    mergeProps: headlessMerge,
    getTransferButtonProps(
      direction: 'toTarget' | 'toSource',
      all = false,
    ): Props {
      return {
        ...getHeadlessMoveButtonProps(ctx, direction, all),
        'data-direction': direction,
      };
    },
    getSearchProps: (side: Side): Props => getHeadlessSearchProps(ctx, side),
    getLiveRegionProps: (): Props => getHeadlessLiveRegionProps(ctx),
    get state(): HeadlessState {
      return getHeadlessState(ctx);
    },
    actions: {
      toggle: (side: Side, key: string | number) => toggle(side, key),
      moveSelected: (from: Side) => move(from),
      moveAll: (from: Side) => move(from, true),
    },
    getState: (): HeadlessState => getHeadlessState(ctx),
    subscribe(fn: () => void): () => void {
      ctx.listeners.add(fn);
      return () => ctx.listeners.delete(fn);
    },
    toggle,
    moveSelected: (from: Side) => move(from),
    moveAll: (from: Side) => move(from, true),
    getRootProps: (): Props => getHeadlessRootProps(),
    getPanelProps: (side: Side): Props => getHeadlessPanelProps(ctx, side),
    getListProps: (side: Side): Props => getHeadlessListProps(side),
    getItemProps: (side: Side, item: HeadlessItem): Props =>
      getHeadlessItemProps(ctx, side, item),
    getMoveButtonProps: (
      direction: 'toTarget' | 'toSource',
      all = false,
    ): Props => getHeadlessMoveButtonProps(ctx, direction, all),
  };
  return api;
}
