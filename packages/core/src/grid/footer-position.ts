export type GridFooterPosition = 'afterRows' | 'bottom';

export interface GridFooterLayout {
  readonly footerTop: number;
  readonly sticky: boolean;
  readonly warning?: string;
}

/** Footer top inside the container: docked to the bottom regardless of row count; auto-height ignores the option with a warning. */
export function gridFooterLayout(opts: {
  position: GridFooterPosition;
  containerHeight: number;
  headerHeight: number;
  rowsHeight: number;
  footerHeight: number;
  autoHeight?: boolean;
}): GridFooterLayout {
  const after = opts.headerHeight + opts.rowsHeight;
  if (opts.autoHeight) {
    return {
      footerTop: after,
      sticky: false,
      ...(opts.position === 'bottom'
        ? {
            warning: 'footerPosition "bottom" is ignored for auto-height grids',
          }
        : {}),
    };
  }
  if (opts.position === 'afterRows') return { footerTop: after, sticky: false };
  return { footerTop: opts.containerHeight - opts.footerHeight, sticky: true };
}
