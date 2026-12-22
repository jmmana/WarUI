/** The drawings of the toolbar, one path each on the 24 px grid. */
import { renderSvgPath } from '../../functions/icon/render-svg-path.js';

const PATHS = {
  delete: 'M4 7h16M9 7V4h6v3m-9 0 1 13h10l1-13M10 11v5M14 11v5',
  outdent: 'M11 6h9M11 12h9M4 18h16M8 6l-4 3 4 3',
  indent: 'M11 6h9M11 12h9M4 18h16M4 6l4 3-4 3',
  undo: 'M9 6 4 11l5 5M4 11h10a6 6 0 0 1 0 12',
  redo: 'm15 6 5 5-5 5M20 11H10a6 6 0 0 0 0 12',
  expandAll: 'm7 9 5-5 5 5M7 15l5 5 5-5',
  collapseAll: 'm7 4 5 5 5-5M7 20l5-5 5 5',
} as const;

/** Arrows that point the other way in right to left pages. */
const DIRECTIONAL: ReadonlySet<string> = new Set([
  'outdent',
  'indent',
  'undo',
  'redo',
]);

export type GanttIcon = keyof typeof PATHS;

/** Renders the drawing of a button; the button carries its name. */
export const renderGanttIcon = (name: GanttIcon) =>
  renderSvgPath(PATHS[name], DIRECTIONAL.has(name));
