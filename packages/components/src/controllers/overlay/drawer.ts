/** Layout helpers for the command palette drawer presentation (COMM-A02-F04). */
export type DrawerSide = 'left' | 'right' | 'top' | 'bottom';

export const DRAWER_SIDES: readonly DrawerSide[] = [
  'left',
  'right',
  'top',
  'bottom',
];
export const DEFAULT_DRAWER_SIDE: DrawerSide = 'right';
export const DEFAULT_DRAWER_SIZE = '420px';

const LENGTH =
  /^(?:\d+|\d*\.\d+)(?:px|rem|em|ch|vw|vh|vmin|vmax|dvw|dvh|svw|svh|lvw|lvh|%)$/;
const CALC = /^calc\(.+\)$/;

export interface DrawerLayout {
  /** Inline style declarations, keyed by camelCase CSS property name. */
  styles: Readonly<Record<string, string>>;
  /** Transform the panel starts from when sliding in. */
  from: string;
}

/** Returns a valid drawer side, falling back to 'right'. */
export function resolveDrawerSide(value: string | null | undefined): DrawerSide {
  return DRAWER_SIDES.find((side) => side === value) ?? DEFAULT_DRAWER_SIDE;
}

/** Returns a CSS length (or calc() expression), falling back to 420px. */
export function resolveDrawerSize(value: string | null | undefined): string {
  const size = value?.trim();
  return size && (LENGTH.test(size) || CALC.test(size))
    ? size
    : DEFAULT_DRAWER_SIZE;
}

/**
 * Computes the fixed layout for a drawer. The size applies to the width of
 * left/right drawers and the height of top/bottom drawers, and is always
 * clamped to the viewport.
 */
export function drawerLayout(
  side: DrawerSide,
  size: string = DEFAULT_DRAWER_SIZE,
): DrawerLayout {
  const length = resolveDrawerSize(size);
  const horizontal = side === 'left' || side === 'right';
  return {
    styles: {
      position: 'fixed',
      margin: '0',
      top: side === 'bottom' ? 'auto' : '0',
      bottom: side === 'top' ? 'auto' : '0',
      left: side === 'right' ? 'auto' : '0',
      right: side === 'left' ? 'auto' : '0',
      width: horizontal ? `min(${length}, 100vw)` : '100vw',
      height: horizontal ? '100dvh' : `min(${length}, 100dvh)`,
      maxWidth: '100vw',
      maxHeight: '100dvh',
    },
    from: {
      left: 'translateX(-100%)',
      right: 'translateX(100%)',
      top: 'translateY(-100%)',
      bottom: 'translateY(100%)',
    }[side],
  };
}

/**
 * Applies the drawer layout to a panel. Sets data-drawer-side and the
 * --war-drawer-from custom property so CSS can animate the slide-in.
 */
export function applyDrawerLayout(
  panel: HTMLElement,
  side: string | null | undefined,
  size: string | null | undefined,
): DrawerSide {
  const resolved = resolveDrawerSide(side);
  const { styles, from } = drawerLayout(resolved, resolveDrawerSize(size));
  Object.assign(panel.style, styles);
  panel.style.setProperty('--war-drawer-from', from);
  panel.dataset.drawerSide = resolved;
  return resolved;
}