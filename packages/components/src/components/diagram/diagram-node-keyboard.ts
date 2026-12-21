import { ER_NODE_TYPE } from '@warlockcode/warui-core/diagram/er';
import type { DiagramHost } from './diagram-host.js';
import { snap } from './diagram-connect-effects.js';
import { commitSelection, userMaySelect } from './diagram-connector-selection.js';
import { onItemArrow } from './diagram-focus-navigation.js';
import { focusItem } from './diagram-groups-toolbar.js';
import { keyboardPointerEvents } from './diagram-long-press.js';
import { setNode } from './diagram-node-render.js';
import { openEditor } from './diagram-table-editor.js';

type DiagramNode = NonNullable<ReturnType<DiagramHost['model']['getNode']>>;

/** Consumes a keyboard event so no other handler sees it. */
function consumeKey(event: KeyboardEvent): void {
  event.preventDefault();
  event.stopPropagation();
}

/** Collapses, expands or toggles a group node on its keys. */
function toggleGroupOnKey(host: DiagramHost, id: string, event: KeyboardEvent): boolean {
  const toggles =
    event.key === ' ' ||
    (event.shiftKey && (event.key === 'ArrowLeft' || event.key === 'ArrowRight'));
  if (!toggles) return false;
  consumeKey(event);
  if (event.key === 'ArrowLeft') host.collapseGroup(id);
  else if (event.key === 'ArrowRight') host.expandGroup(id);
  else host.toggleGroup(id);
  return true;
}

/** Nudges the selection with Alt plus an arrow key. */
function nudgeOnKey(host: DiagramHost, id: string, event: KeyboardEvent): boolean {
  const arrows: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  const step = arrows[event.key];
  if (!(host.nudgeStep > 0 && event.altKey && step && !host.readOnly)) return false;
  consumeKey(event);
  const d = host.nudgeStep * (event.shiftKey ? 10 : 1);
  host.nudge(step[0] * d, step[1] * d, host.selectedIds.includes(id) ? host.selectedIds : [id]);
  return true;
}

/** Focuses the first or last node on Home and End. */
function focusEdgeOnKey(host: DiagramHost, event: KeyboardEvent): void {
  const list = host.model.nodes;
  const target = event.key === 'Home' ? list[0] : list.at(-1);
  if (!target) return;
  consumeKey(event);
  focusItem(host, target.id);
  if (event.shiftKey && host.selectionMode === 'multiple') commitSelection(host, [...new Set([...host.selectedIds, target.id])], host.selectedConnectorIds, 'keyboard');
}

/** Toggles a node in the multi selection on Ctrl plus Space or Enter. */
function toggleSelectionOnKey(host: DiagramHost, id: string, event: KeyboardEvent): boolean {
  if (!(event.ctrlKey && (event.key === ' ' || event.key === 'Enter') && host.selectionMode === 'multiple' && userMaySelect(host, id))) return false;
  consumeKey(event);
  commitSelection(host, 
    host.selectedIds.includes(id) ? host.selectedIds.filter((x) => x !== id) : [...host.selectedIds, id],
    host.selectedConnectorIds,
    'keyboard',
  );
  return true;
}

/** Moves an ER table with arrows or opens its editor on Enter. */
function handleErNodeKey(host: DiagramHost, id: string, node: DiagramNode, event: KeyboardEvent): boolean {
  const step = event.shiftKey ? 40 : 10;
  const move: Record<string, [number, number]> = {
    ArrowLeft: [-step, 0],
    ArrowRight: [step, 0],
    ArrowUp: [0, -step],
    ArrowDown: [0, step],
  };
  const delta = move[event.key];
  if (delta && (event.altKey || !event.ctrlKey)) {
    consumeKey(event);
    host.setSnapshot();
    host.model.updateNode(id, {
      x: snap(host, node.x + delta[0]),
      y: snap(host, node.y + delta[1]),
    });
    host.requestUpdate();
    host.emit('node-move', { id, node: host.model.getNode(id) });
    return true;
  }
  if (event.key !== 'Enter') return false;
  consumeKey(event);
  setNode(host, id, event);
  openEditor(host, { kind: 'table', nodeId: id, x: node.x + 20, y: node.y + 20 });
  return true;
}

/** Executes onNodeKeyDown for WarDiagram. */
export function handleNodeKeyDown(host: DiagramHost, id: string, event: KeyboardEvent): void {
  const node = host.model.getNode(id);
  if (node?.isGroup && toggleGroupOnKey(host, id, event)) return;
  if (nudgeOnKey(host, id, event)) return;
  if ((event.key === 'Home' || event.key === 'End') && host.a11yEnabled) {
    focusEdgeOnKey(host, event);
    return;
  }
  if (toggleSelectionOnKey(host, id, event)) return;
  if (onItemArrow(host, id, event)) return;
  keyboardPointerEvents(host, event);
  if (host.isLocked(id) && event.key !== 'Enter' && event.key !== ' ') return;
  if (node?.type === ER_NODE_TYPE && handleErNodeKey(host, id, node, event)) return;
  if (event.key !== 'Enter' && event.key !== ' ') return;
  event.preventDefault();
  setNode(host, id, event);
}
