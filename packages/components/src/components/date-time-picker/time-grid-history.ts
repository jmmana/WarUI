import { TimeGridEditing } from './time-grid-editing.js';


/** Undo and redo history of the time grid model. */
export class TimeGridHistory extends TimeGridEditing {
  undoLastPaste(): boolean {
    if (this.lastPaste.length === 0) return false;
    this.undo();
    this.lastPaste = [];
    return true;
  }


  undo(): boolean {
    const entry = this.undoStack.pop();
    if (!entry) return false;
    for (const c of entry.changes) this.write({ ...c, newValue: c.oldValue });
    const last = entry.changes[entry.changes.length - 1];
    if (last) this.current = { row: last.row, column: last.column };
    this.redoStack.push(entry);
    this.emit('historyChanged', this.historyState());
    return true;
  }


  redo(): boolean {
    const entry = this.redoStack.pop();
    if (!entry) return false;
    for (const c of entry.changes) this.write(c);
    this.undoStack.push(entry);
    this.emit('historyChanged', this.historyState());
    return true;
  }


  clearHistory(): void {
    this.undoStack = [];
    this.redoStack = [];
    this.emit('historyChanged', this.historyState());
  }
}
