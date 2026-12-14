export interface WarGridEmptyBaseLayerOptions {
  readonly enabled?: boolean;
  readonly striped?: boolean;
  readonly rowHeight?: number;
}

/** Empty base layer: filler rows that fill the viewport below the data. */
export function createGridEmptyBaseLayer(
  initial: WarGridEmptyBaseLayerOptions = {},
  onChange?: (o: Required<WarGridEmptyBaseLayerOptions>) => void,
) {
  let opts: Required<WarGridEmptyBaseLayerOptions> = {
    enabled: true,
    striped: false,
    rowHeight: 30,
    ...initial,
  };
  return {
    setEnabled(enabled: boolean) {
      opts = { ...opts, enabled };
      onChange?.(opts);
    },
    setOptions(partial: WarGridEmptyBaseLayerOptions) {
      opts = { ...opts, ...partial };
      onChange?.(opts);
    },
    getFillerRowCount(viewportHeight: number, dataRows: number): number {
      return opts.enabled
        ? Math.max(0, Math.ceil(viewportHeight / opts.rowHeight) - dataRows)
        : 0;
    },
    get options() {
      return opts;
    },
  };
}
