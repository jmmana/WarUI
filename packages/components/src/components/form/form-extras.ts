/** The optional parts of a form, and where the controller calls them. */
import { syncListKeys, getArrayChanges } from './form-array-changes.js';
import type { FormController } from './form-controller.js';
import { FormDraft } from './form-draft.js';
import { applyFormImport, createFormExport } from './form-export.js';
import { getDisplayValue } from './form-format.js';
import { FormHistory } from './form-history.js';
import { FormInitial } from './form-initial.js';
import type {
  WarFormArrayChanges,
  WarFormExport,
  WarFormExportOptions,
  WarFormUnregisterOptions,
} from './form-option-types.js';
import { applyUnregister } from './form-unmount.js';

export class FormExtras {
  readonly history: FormHistory;
  readonly initial: FormInitial;
  readonly draft: FormDraft;
  /** The `idKey` of each list that has one. */
  readonly idKeys = new Map<string, string>();

  constructor(readonly form: FormController) {
    this.history = new FormHistory(form);
    this.initial = new FormInitial(form);
    this.draft = new FormDraft(form);
  }

  /** After the fields were looked for again. */
  handleScan(): void {
    this.initial.lock();
    if (!this.initial.isLoading) this.draft.restore();
    this.history.prepare();
  }

  handleChange(path: string): void {
    this.history.record(path);
    this.draft.schedule();
    const { host, submission } = this.form;
    if (!host.clearSuccessOnChange || !submission.record.isSucceeded) return;
    submission.record.isSucceeded = false;
    this.form.syncState();
  }

  getArrayChanges(path: string): WarFormArrayChanges {
    return getArrayChanges(this.form, path, this.idKeys.get(path));
  }

  getDisplayValue(path: string): unknown {
    return getDisplayValue(this.form, path);
  }

  unregister(path: string, options?: WarFormUnregisterOptions): void {
    applyUnregister(this.form, path, options);
  }

  exportState(options?: WarFormExportOptions): WarFormExport {
    return createFormExport(this.form, options);
  }

  importState(input: unknown): void {
    applyFormImport(this.form, input);
  }

  /** Before dirty state is worked out. */
  align(): void {
    if (this.idKeys.size) syncListKeys(this.form, this.idKeys);
  }
}
