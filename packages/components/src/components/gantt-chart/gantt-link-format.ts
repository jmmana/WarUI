import type { WarGanttDependency, WarGanttLink } from './gantt-types.js';

/** A dependency with `source` and `target` too, as callbacks receive it. */
export const formatLink = (link: WarGanttDependency): WarGanttLink => ({
  ...link,
  source: link.from,
  target: link.to,
});
