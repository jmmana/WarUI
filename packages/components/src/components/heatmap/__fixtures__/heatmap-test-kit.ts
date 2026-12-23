import { WarHeatmap } from '../war-heatmap.js';

export const heatmapRows = ['a', 'b', 'c'];
export const heatmapColumns = ['x', 'y', 'z'];
export const heatmapValues = [
  [1, 2, 3],
  [4, null, 6],
  [7, 8, 9],
];

/** Mounts a heatmap with a 3x3 grid and waits for its first render. */
export async function mountHeatmap(props: Partial<WarHeatmap> = {}) {
  const element = new WarHeatmap();
  Object.assign(
    element,
    {
      data: heatmapValues,
      rows: heatmapRows,
      columns: heatmapColumns,
      noAnimation: true,
    },
    props,
  );
  document.body.append(element);
  await element.updateComplete;
  return element;
}
