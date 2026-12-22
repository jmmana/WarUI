/**
 * Dragging items onto folders, and files from the computer onto the manager.
 * The handlers answer the browser at once; the work loads afterwards.
 */
import type * as Actions from './features/actions.js';
import type * as Upload from './features/upload.js';
import { ROOT_KEY } from './file-manager-folders.js';
import { isFolder } from './file-manager-source.js';
import type { FileManagerState } from './file-manager-state.js';

const TYPE = 'application/x-war-files';

interface Drag {
  ids: string[];
  over: Element | undefined;
}

const drags = new WeakMap<FileManagerState, Drag>();

function getDrag(host: FileManagerState): Drag {
  let drag = drags.get(host);
  if (!drag) drags.set(host, (drag = { ids: [], over: undefined }));
  return drag;
}

/** The folder under the pointer: a row, a tile, a path step or a tree node. */
function getTarget(
  host: FileManagerState,
  event: DragEvent,
): { folderId: string; element: Element | undefined } | undefined {
  for (const node of event.composedPath()) {
    if (!(node instanceof HTMLElement)) continue;
    const { id, folder, key } = node.dataset;
    if (folder !== undefined) return { folderId: folder, element: node };
    if (key !== undefined)
      return { folderId: key === ROOT_KEY ? '' : key, element: node };
    const item = id === undefined ? undefined : host.source.item(id);
    if (item && isFolder(item)) return { folderId: item.id, element: node };
    if (node.classList.contains('content'))
      return { folderId: host.folderId, element: undefined };
  }
  return undefined;
}

function setDropMark(drag: Drag, element: Element | undefined): void {
  if (drag.over === element) return;
  drag.over?.removeAttribute('data-drop');
  element?.setAttribute('data-drop', '');
  drag.over = element;
}

/** Puts the dragged items in the transfer. */
export function handleDragStart(
  host: FileManagerState,
  event: DragEvent,
): void {
  const id = (event.target as HTMLElement).dataset?.['id'];
  if (id === undefined || !event.dataTransfer) return;
  const selected = host.selectedIds.includes(id) ? host.selectedIds : [id];
  const drag = getDrag(host);
  const items = host.getItems(selected);
  const canMove = host.isAllowed('move', items);
  const canCopy = host.isAllowed('copy', items);
  if (!canMove && !canCopy) return event.preventDefault();
  drag.ids = [...selected];
  event.dataTransfer.setData(TYPE, '');
  event.dataTransfer.effectAllowed =
    canMove && canCopy ? 'copyMove' : canMove ? 'move' : 'copy';
}

const getMode = (event: DragEvent): 'move' | 'copy' =>
  event.ctrlKey || event.altKey ? 'copy' : 'move';

/** Says whether the place under the pointer takes a drop. */
export function handleDragOver(host: FileManagerState, event: DragEvent): void {
  const data = event.dataTransfer;
  if (!data) return;
  const drag = getDrag(host);
  const isFiles = data.types.includes('Files');
  if (!isFiles && !data.types.includes(TYPE)) return;
  const target = getTarget(host, event);
  const accepts = isFiles
    ? host.isOffered('upload')
    : !!target &&
      !!(event.ctrlKey || event.altKey || target.element) &&
      !drag.ids.some((id) => host.source.contains(id, target.folderId));
  if (isFiles) event.preventDefault();
  if (!accepts) {
    setDropMark(drag, undefined);
    if (isFiles) data.dropEffect = 'none';
    return;
  }
  event.preventDefault();
  data.dropEffect = isFiles ? 'copy' : getMode(event);
  const content = host.renderRoot.querySelector('.content') ?? undefined;
  setDropMark(drag, target?.element ?? content);
}

/** Removes the marks of a drag. */
export function handleDragEnd(host: FileManagerState): void {
  const drag = getDrag(host);
  setDropMark(drag, undefined);
  drag.ids = [];
}

/** Removes the mark when the pointer leaves the manager. */
export function handleDragLeave(
  host: FileManagerState,
  event: DragEvent,
): void {
  const next = event.relatedTarget as Node | null;
  if (!next || !host.renderRoot.contains(next))
    setDropMark(getDrag(host), undefined);
}

/** Moves or copies the dragged items, or uploads the dropped files. */
export function handleDrop(host: FileManagerState, event: DragEvent): void {
  const data = event.dataTransfer;
  if (!data) return;
  const { ids } = getDrag(host);
  const target = getTarget(host, event);
  handleDragEnd(host);
  if (data.types.includes('Files')) {
    event.preventDefault();
    // Read now: the browser empties the transfer after this event.
    const files = [...data.files];
    const folderId = target?.folderId ?? host.folderId;
    if (files.length)
      void host.withPart<typeof Upload>('upload', (part) =>
        part.handleFiles(host, files, folderId),
      );
  } else if (data.types.includes(TYPE) && target) {
    event.preventDefault();
    const items = host.getItems(ids);
    const mode = getMode(event);
    void host.withPart<typeof Actions>('actions', (part) =>
      part.handleTransfer(host, mode, items, target.folderId),
    );
  }
}
