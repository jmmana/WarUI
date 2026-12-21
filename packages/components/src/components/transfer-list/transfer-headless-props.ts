import type { HeadlessItem } from './transfer-headless.js';
import {
  emitHeadlessChange,
  getHeadlessList,
  getMoveHeadlessKeys,
  getStepHeadlessFocus,
  toggleHeadlessSelection,
  type HeadlessContext,
  type HeadlessSide,
} from './transfer-headless-state.js';

type Props = Record<string, unknown>;
type KeyEvent = { key: string; preventDefault(): void };

/** Handles the keyboard on one item: toggle, move focus or move the item. */
function handleHeadlessItemKey(
  ctx: HeadlessContext,
  side: HeadlessSide,
  item: HeadlessItem,
  e: KeyEvent,
): void {
  if (e.key === ' ') {
    e.preventDefault();
    if (!item.disabled) toggleHeadlessSelection(ctx, side, item.key);
  } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault();
    getStepHeadlessFocus(ctx, side, item.key, e.key === 'ArrowDown' ? 1 : -1);
  } else if (e.key === 'Enter') {
    e.preventDefault();
    if (!ctx.selection[side].length && !item.disabled)
      ctx.selection[side] = [item.key];
    getMoveHeadlessKeys(ctx, side);
  }
}

/** Returns the props of one option element. */
export function getHeadlessItemProps(
  ctx: HeadlessContext,
  side: HeadlessSide,
  item: HeadlessItem,
): Props {
  const selected = ctx.selection[side].includes(item.key);
  const first = getHeadlessList(ctx, side).find((i) => !i.disabled)?.key;
  const tab = (ctx.focused[side] ?? first) === item.key;
  return {
    role: 'option',
    'aria-selected': selected,
    'aria-disabled': item.disabled ? true : undefined,
    tabIndex: tab ? 0 : -1,
    'data-selected': selected ? '' : undefined,
    'data-disabled': item.disabled ? '' : undefined,
    onClick: () => !item.disabled && toggleHeadlessSelection(ctx, side, item.key),
    onKeyDown: (e: KeyEvent) => handleHeadlessItemKey(ctx, side, item, e),
  };
}

/** Returns the props of a move button. */
export function getHeadlessMoveButtonProps(
  ctx: HeadlessContext,
  direction: 'toTarget' | 'toSource',
  all = false,
): Props {
  const from: HeadlessSide = direction === 'toTarget' ? 'source' : 'target';
  return {
    type: 'button',
    'aria-label': `${all ? 'Move all' : 'Move selected'} ${direction === 'toTarget' ? 'right' : 'left'}`,
    disabled: all
      ? getHeadlessList(ctx, from).length === 0
      : ctx.selection[from].length === 0,
    onClick: () => getMoveHeadlessKeys(ctx, from, all),
  };
}

/** Returns the props of a search input for one side. */
export function getHeadlessSearchProps(
  ctx: HeadlessContext,
  side: HeadlessSide,
): Props {
  return {
    type: 'search',
    role: 'searchbox',
    'aria-label': `Search ${side}`,
    value: ctx.queries[side],
    onValueChange: (e: { target: { value: string } }) => {
      ctx.queries[side] = e.target.value;
      emitHeadlessChange(ctx);
    },
  };
}

/** Returns the props of the polite live region. */
export function getHeadlessLiveRegionProps(ctx: HeadlessContext): Props {
  return {
    role: 'status',
    'aria-live': 'polite',
    'aria-atomic': true,
    children: ctx.announcement,
  };
}

/** Returns the props of the root group. */
export function getHeadlessRootProps(): Props {
  return { role: 'group', 'data-transferring': undefined };
}

/** Returns the props of one side panel. */
export function getHeadlessPanelProps(
  ctx: HeadlessContext,
  side: HeadlessSide,
): Props {
  return {
    role: 'group',
    'data-side': side,
    'data-empty': getHeadlessList(ctx, side).length === 0 ? '' : undefined,
  };
}

/** Returns the props of one side listbox. */
export function getHeadlessListProps(side: HeadlessSide): Props {
  return { role: 'listbox', 'aria-multiselectable': true, 'data-side': side };
}
