/**
 * Inline, form and batch editing, creating, deleting, undo, remote saves, file
 * drops and reordering: loaded with `editing` or `reorderable`, or with the first call
 * that needs it.
 *
 * Each module registers itself as it evaluates; taking one value from each by
 * name is what keeps it in a bundle. The order matters: the editor form wraps
 * the `beginEdit` registered before it.
 */
import { cancelEdit } from '../edit-cancel-render.js';
import { saveChanges } from '../editbatch.js';
import { addItem } from '../editcreate.js';
import { deleteItems } from '../editdelete.js';
import { getChanges } from '../editdirty.js';
import { openEditorForm } from '../editform.js';
import { retrySave } from '../editremote.js';
import { undo } from '../editundo.js';
import { validateValues } from '../editvalidate.js';
import { renderFileDrop } from '../filedrop-upload.js';
import { renderReorderHandle } from '../reorder-drag.js';
import { handleReorderKeydown } from '../reorderkey-handlers.js';
import { moveItems } from '../reordermulti.js';
import { isLocked } from '../reorderrules.js';
import { autoScroll } from '../reorderscroll.js';
import { transferDrop } from '../reorderxfer.js';
import { zoneDrop } from '../reorderzones.js';

/** One value of every module of the feature. */
export const editingParts: readonly unknown[] = [
  cancelEdit,
  saveChanges,
  addItem,
  deleteItems,
  getChanges,
  openEditorForm,
  retrySave,
  undo,
  validateValues,
  renderFileDrop,
  renderReorderHandle,
  handleReorderKeydown,
  moveItems,
  isLocked,
  autoScroll,
  transferDrop,
  zoneDrop,
];
