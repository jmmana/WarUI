/** The value of the element: assignment, the change event and the form value. */
import { setInternalsFormValue } from '../../functions/form/set-internals-form-value.js';
import { createSentDetail } from './spreadsheet-changes.js';
import type {
  WarSpreadsheetChangeDetail,
  WarWorkbook,
} from './spreadsheet-types.js';
import type { SpreadsheetUi } from './spreadsheet-ui.js';
import type { WarSpreadsheet } from './war-spreadsheet.js';

export class SpreadsheetValue {
  /** The last assigned workbook, which a form reset puts back. */
  initial: WarWorkbook | null = null;
  /** The detail of the last accepted or running `war-change`. */
  #emitted?: WarSpreadsheetChangeDetail;
  #isValueRead = false;
  readonly #internals: ElementInternals | undefined;

  constructor(
    readonly host: WarSpreadsheet,
    internals: ElementInternals | undefined,
  ) {
    this.#internals = internals;
  }

  /** Replaces the content; handing back the value of the last change keeps the history. */
  load(ui: SpreadsheetUi, next: WarWorkbook | null | undefined): boolean {
    if (next && this.#isValueRead && next === this.#emitted?.value)
      return false;
    this.initial = next ?? null;
    this.#emitted = undefined;
    this.#isValueRead = false;
    ui.session.load(next);
    this.handleSubmit(ui);
    return true;
  }

  /** Sends `war-change`; false when the application canceled it. */
  handleChange(
    ui: SpreadsheetUi,
    detail: WarSpreadsheetChangeDetail,
    send: (sent: WarSpreadsheetChangeDetail, cancelable: boolean) => boolean,
  ): boolean {
    // Notes whether the application reads the value, so nothing is built for nothing.
    this.#isValueRead = false;
    const sent = createSentDetail(detail, () => (this.#isValueRead = true));
    this.#emitted = detail;
    const accepted = send(
      sent,
      detail.reason !== 'undo' && detail.reason !== 'redo',
    );
    if (accepted) this.handleSubmit(ui);
    else this.#emitted = undefined;
    return accepted;
  }

  /** Writes the workbook into the surrounding form. */
  handleSubmit(ui: SpreadsheetUi): void {
    if (!this.host.name || !this.#internals) return;
    queueMicrotask(() =>
      setInternalsFormValue(
        this.#internals,
        JSON.stringify(ui.session.toJSON()),
      ),
    );
  }
}
