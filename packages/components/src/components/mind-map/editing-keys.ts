/** The keys that change the map. */
import { findTopic } from '@warlockcode/warui-core/mind-map/tree';
import type { EditingController } from './editing-controller.js';
import type { MindMapBase } from './mind-map-base.js';
import { getArrowRole } from './navigation.js';

/** Alt and an arrow: reorder among siblings, or move a level in or out. */
function handleMoveKey(
  editing: EditingController,
  host: MindMapBase,
  id: string,
  key: string,
): boolean {
  const box = host.canvas.placement?.boxes.get(id);
  const role = box && getArrowRole(key, box);
  const place = findTopic(host.root, id);
  if (!role || !place?.parent) return Boolean(role);
  const { parent, index, ancestors } = place;
  if (role === 'previous' && index > 0) editing.move(id, parent.id, index - 1);
  if (role === 'next' && index < parent.children!.length - 1)
    editing.move(id, parent.id, index + 1);
  if (role === 'child' && index > 0)
    editing.move(id, parent.children![index - 1]!.id);
  const grandparent = ancestors.at(-2);
  if (role === 'parent' && grandparent)
    editing.move(
      id,
      grandparent.id,
      findTopic(host.root, parent.id)!.index + 1,
    );
  return true;
}

/** Undo and redo; true when the key was one of them. */
function handleHistoryKey(
  editing: EditingController,
  event: KeyboardEvent,
): boolean {
  if (!(event.ctrlKey || event.metaKey) || event.altKey) return false;
  const key = event.key.toLowerCase();
  if (key === 'z' && !event.shiftKey) editing.undo();
  else if (key === 'z' || key === 'y') editing.redo();
  else return false;
  return true;
}

/** Runs one editing key on a topic; true when it was used. */
export function handleEditingKey(
  editing: EditingController,
  host: MindMapBase,
  id: string,
  event: KeyboardEvent,
): boolean {
  if (handleHistoryKey(editing, event)) return true;
  if (event.ctrlKey || event.metaKey) return false;
  if (event.altKey) return handleMoveKey(editing, host, id, event.key);
  if (event.shiftKey && event.key === 'Tab') return false;
  if (event.key === 'Tab' || event.key === 'Insert')
    editing.addAndRename(id, 'child');
  else if (event.key === 'Enter') editing.addAndRename(id, 'sibling');
  else if (event.key === 'F2' && event.shiftKey) {
    host.select(id);
    void host.toggleDetails();
  } else if (event.key === 'F2') editing.startRename(id);
  else if (event.key === 'Delete' || event.key === 'Backspace')
    editing.remove(id);
  else return false;
  return true;
}
