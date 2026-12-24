/** Puts what the checks found on the page, and reads out what is new. */
import type { FormChecks } from './form-checks.js';
import type { FormController } from './form-controller.js';
import { isShown } from './form-modes.js';
import type { WarFormErrors } from './form-types.js';

const getErrorKey = (path: string, list: readonly string[]): string =>
  `${path}:${list.join(' ')}`;

export class FormPainter {
  #isPainting = false;

  constructor(
    readonly form: FormController,
    readonly checks: FormChecks,
  ) {}

  /** Outside a submit, a new message is read once. */
  emitAnnouncement(errors: WarFormErrors): void {
    if (this.form.submission.isChecking || !isShown(this.form)) return;
    const first = Object.entries(errors).find(
      ([path]) => !this.#shown.has(getErrorKey(path, errors[path]!)),
    );
    if (first) this.view?.emitErrorAnnouncement(this.form, first[0], first[1]);
    else if (
      (this.form.host.validateOn ?? 'submit') !== 'submit' &&
      !this.view
    )
      this.#announceLater = errors;
  }

  #announceLater: WarFormErrors | undefined;
  #shown = new Set<string>();
  view: typeof import('./features/errors.js') | undefined;

  /** Shows the messages, loading the display the first time there is one. */
  async render(): Promise<void> {
    if (!this.view) {
      if (
        !Object.keys({ ...this.checks.errors, ...this.checks.notes.found })
          .length
      )
        return;
      this.view = await this.form.loadErrorView();
      const later = Object.entries(this.#announceLater ?? {})[0];
      this.#announceLater = undefined;
      if (later)
        this.view?.emitErrorAnnouncement(this.form, later[0], later[1]);
    }
    this.paint();
  }

  paint(): void {
    if (!this.view || this.#isPainting) return;
    this.#isPainting = true;
    const isVisible = isShown(this.form);
    const errors = isVisible ? this.checks.errors : {};
    this.view.renderFieldErrors(this.form, errors);
    this.view.renderNotes(this.form, isVisible ? this.checks.notes.found : {});
    this.#shown = new Set(
      Object.entries(errors).map(([path, list]) => getErrorKey(path, list)),
    );
    this.#isPainting = false;
  }

  async getView(): Promise<typeof import('./features/errors.js') | undefined> {
    await this.render();
    return this.view;
  }
}
