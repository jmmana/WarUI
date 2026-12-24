/** Lets go of a selected link that can no longer be seen or is gone. */
import { isFolded } from './gantt-link-collapse.js';
import { formatLink } from './gantt-link-format.js';
import { getGraph } from './gantt-graph.js';
import { getLinkId } from './gantt-link-id.js';
import type { WarGanttDependency } from './gantt-types.js';
import type { WarGanttChart } from './war-gantt-chart.js';

interface Seen {
  link?: WarGanttDependency | undefined;
  collapsed?: ReadonlySet<string> | undefined;
  mode?: string;
}

/** True when closing a summary, or the mode, left the link without a line. */
function isNowFolded(
  host: WarGanttChart,
  link: WarGanttDependency,
  seen: Seen,
): boolean {
  const { collapsed, mode } = seen;
  seen.collapsed = host.collapsed;
  seen.mode = host.collapsedLinkMode;
  const isSame = collapsed === host.collapsed && mode === seen.mode;
  if (collapsed === undefined || isSame) return false;
  const drawn = getGraph(host).links.find((item) => item.dependency === link);
  return !!drawn && isFolded(host, drawn);
}

/** Called before each picture. */
export function createSelectionSync(
  host: WarGanttChart,
  select: (host: WarGanttChart, id: string) => boolean,
  find: (host: WarGanttChart, id: string) => WarGanttDependency | undefined,
): () => void {
  const seen: Seen = {};
  return () => {
    const id = host.selectedLinkId;
    const link = id ? find(host, id) : undefined;
    if (link && isNowFolded(host, link, seen)) return void select(host, '');
    seen.collapsed = host.collapsed;
    seen.mode = host.collapsedLinkMode;
    if (!id || link) return void (seen.link = link);
    // An id set before its link arrives is kept for it.
    const old = seen.link;
    if (!old || getLinkId(host, old) !== id) return;
    seen.link = undefined;
    host.selectedLinkId = '';
    host.onLinkDeselect?.(formatLink(old));
  };
}
