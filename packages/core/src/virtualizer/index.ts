import { VirtualAxis, type AxisOptions } from './axis.js';

export {
  VirtualAxis,
  type Alignment,
  type AxisOptions,
  type IndexRange,
} from './axis.js';

/** Creates independent row and column axes for a two-dimensional viewport. */
export function createVirtualizer(rows: AxisOptions, columns: AxisOptions) {
  const rowAxis = new VirtualAxis(rows);
  const columnAxis = new VirtualAxis(columns);
  return {
    rows: rowAxis,
    columns: columnAxis,
    visibleRange(viewport: {
      top: number;
      left: number;
      height: number;
      width: number;
    }) {
      return {
        rows: rowAxis.visibleRange(viewport.top, viewport.height),
        columns: columnAxis.visibleRange(viewport.left, viewport.width),
      };
    },
  };
}
