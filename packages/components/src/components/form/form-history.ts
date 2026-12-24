/** Undo and redo: one step per change, typing in one field grouped. */
import type { FormController } from './form-controller.js';
import { isSameFormData } from './form-data.js';
import type { Saved } from './form-writes.js';

export class FormHistory {
  #past: Saved[] = [];
  #future: Saved[] = [];
  #last: Saved | undefined;
  #path = '';
  #time = 0;
  #isStepping = false;

  constructor(readonly form: FormController) {}

  get #options() {
    const options = this.form.host.history;
    return options?.enabled ? options : undefined;
  }

  get canUndo(): boolean {
    return this.#past.length > 0;
  }

  get canRedo(): boolean {
    return this.#future.length > 0;
  }

  clear(): void {
    this.#past = [];
    this.#future = [];
    this.#last = undefined;
    this.#path = '';
  }

  /** Takes the values as they are as the point the next step goes back to. */
  resync(): void {
    if (this.#options) this.#last = this.form.writes.getSaved();
  }

  /** Call before a change is possible, so the first one can be undone. */
  prepare(): void {
    if (!this.#past.length && !this.#future.length) this.resync();
  }

  /** Notes a change of the values; an empty path means several fields. */
  record(path: string): void {
    const options = this.#options;
    if (!options || this.#isStepping) return;
    const now = this.form.writes.getSaved();
    const last = this.#last;
    this.#last = now;
    if (!last || isSameFormData(last.values, now.values)) return;
    const isSameStep =
      path !== '' &&
      path === this.#path &&
      Date.now() - this.#time < (options.groupMs ?? 500);
    this.#path = path;
    this.#time = Date.now();
    this.#future = [];
    if (isSameStep && this.#past.length) return;
    this.#past.push(last);
    this.#past.splice(0, this.#past.length - (options.limit ?? 50));
  }

  undo(): boolean {
    return this.#applyStep(this.#past, this.#future, 'formUndone');
  }

  redo(): boolean {
    return this.#applyStep(this.#future, this.#past, 'formRedone');
  }

  #applyStep(
    from: Saved[],
    to: Saved[],
    said: 'formUndone' | 'formRedone',
  ): boolean {
    const target = from.pop();
    if (!target) return false;
    const { writes } = this.form;
    const now = writes.getSaved();
    to.push(now);
    writes.load({ ...now, values: target.values, lists: target.lists });
    this.#last = writes.getSaved();
    this.#path = '';
    this.#isStepping = true;
    this.form.syncState();
    this.form.emitChange('');
    this.#isStepping = false;
    this.form.live.announce(this.form.text(said));
    return true;
  }

  /** Ctrl or Cmd with Z undoes; with Shift, or with Y, redoes. */
  handleKey(event: KeyboardEvent): void {
    if (!this.#options?.shortcuts || !(event.ctrlKey || event.metaKey)) return;
    const key = event.key.toLowerCase();
    if (event.altKey || (key !== 'z' && key !== 'y')) return;
    event.preventDefault();
    if (key === 'y' || event.shiftKey) this.redo();
    else this.undo();
  }
}
