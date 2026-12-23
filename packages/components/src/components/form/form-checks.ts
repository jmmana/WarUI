/** When to check what, which answers are stale, and the messages in force. */
import { isThenable } from '../../functions/misc/is-thenable.js';
import type { FormController } from './form-controller.js';
import {
  getMergedErrors,
  getMovedErrors,
  parseFormErrors,
} from './form-server-errors.js';
import {
  emitFieldsValidated,
  getChangePaths,
  createFormCheck,
  createMessageContext,
  hasRules,
  loadSchema,
  type RunCause,
} from './form-rule-run.js';
import type { WarFormResult } from './form-rule-types.js';
import { computeFormErrors, type FormCheck } from './form-validation.js';
import { FormNotes } from './form-notes.js';
import { createRun, type Run } from './form-runs.js';
import { getFormLocale } from './form-locale.js';
import { isShown } from './form-modes.js';
import { updateMessages } from './form-results.js';
import { FormDebounce, readFieldText } from './form-timing.js';
import type { WarFormErrors, WarStandardSchema } from './form-types.js';

const getErrorKey = (path: string, list: readonly string[]): string =>
  `${path}:${list.join(' ')}`;
export class FormChecks {
  #found: WarFormErrors = {};
  #server: WarFormErrors = {};
  /** Fields whose text could not be parsed. */
  #unread: WarFormErrors = {};
  /** Paths that have been checked once, so a change checks them again. */
  readonly #checked = new Set<string>();
  readonly #runs = new Set<Run>();
  #isPainting = false;
  /** What each field held when it was last left. */
  readonly #left = new Map<string, string | undefined>();
  /** What each message stands for. */
  readonly results = new Map<string, WarFormResult>();
  pending = 0;
  readonly notes = new FormNotes();
  readonly debounce = new FormDebounce();
  /** Fields that have shown an error, for `lazyThenEager`. */
  readonly wrong = new Set<string>();

  constructor(readonly form: FormController) {}

  /** The messages shown, from the rules and from the server. */
  get errors(): WarFormErrors {
    return getMergedErrors([this.#unread, this.#server, this.#found]);
  }

  /** Server messages stay until their field changes. */
  async setServerErrors(input: unknown): Promise<void> {
    this.#server = parseFormErrors(input);
    await this.#renderView();
  }

  /** Flags a field whose text cannot be parsed; no message takes it off. */
  setParseError(path: string, message?: string): void {
    if (message === this.#unread[path]?.[0]) return;
    if (message) this.#unread[path] = [message];
    else delete this.#unread[path];
    void this.#renderView();
    this.paint();
    this.form.syncState();
  }

  /** Moves every message to the new path of its field; undefined drops it. */
  move(getPath: (path: string) => string | undefined): void {
    this.abort();
    this.debounce.cancel();
    this.#found = getMovedErrors(this.#found, getPath);
    this.#server = getMovedErrors(this.#server, getPath);
    this.notes.move(getPath);
    this.#unread = getMovedErrors(this.#unread, getPath);
    const checked = [...this.#checked].map(getPath);
    this.#checked.clear();
    for (const path of checked) if (path !== undefined) this.#checked.add(path);
  }

  drop(isDropped: (path: string) => boolean): void {
    this.move((path) => (isDropped(path) ? undefined : path));
    this.paint();
  }

  clear(): void {
    this.abort();
    this.debounce.cancel();
    this.wrong.clear();
    this.debounce.seen.clear();
    this.#found = {};
    this.#server = {};
    this.#unread = {};
    this.#checked.clear();
    this.#left.clear();
    this.notes.found = {};
    this.paint();
  }

  abort(): void {
    for (const run of this.#runs) run.abort.abort();
    this.#runs.clear();
  }

  clearServerErrors(): void {
    this.#server = {};
  }
  #locale: string | undefined;

  /** A new language writes the messages again; nothing is checked. */
  handleLocale(): void {
    const locale = getFormLocale(this.form.host);
    const was = this.#locale;
    this.#locale = locale;
    if (was === undefined || was === locale) return;
    const context = createMessageContext(this.form);
    this.#found = updateMessages(this.#found, this.results, context);
    this.notes.update(context);
    this.paint();
    this.form.syncState();
  }

  /** Rechecks what a change can affect. */
  handleChange(path: string): Promise<unknown> | undefined {
    const hadServerError =
      Object.hasOwn(this.#server, path) || Object.hasOwn(this.#server, '');
    delete this.#server[path];
    delete this.#server[''];
    const paths = getChangePaths(this.form, path, this.#checked, {
      ...this.#found,
      ...this.notes.found,
    });
    this.debounce.holdTyped(this.form, path, paths, (only) =>
      this.run(only, { reason: 'change', source: path }),
    );
    if (paths.size)
      return Promise.resolve(
        this.run(paths, { reason: 'change', source: path }),
      );
    if (hadServerError) {
      this.paint();
      this.form.syncState();
    }
    return undefined;
  }

  /** A field was left: checks it, unless it is as when it was last left. */
  handleBlur(path: string): void {
    const seen = readFieldText(this.form, path);
    if (this.#checked.has(path) && this.#left.get(path) === seen) return;
    this.#left.set(path, seen);
    void this.run(new Set([path]), { reason: 'blur' });
  }

  /** Checks again what was checked before, after the rules changed. */
  handleRulesChange(): void {
    const paths = [...this.#checked].filter(
      (path) => hasRules(this.form, path) || Object.hasOwn(this.#found, path),
    );
    if (paths.length) void this.run(new Set(paths), { reason: 'change' });
  }

  /** Checks paths, or all; answers at once unless something is asynchronous. */
  run(
    paths?: ReadonlySet<string>,
    cause?: RunCause,
  ): boolean | Promise<boolean> {
    this.debounce.cancel(paths);
    const run = createRun(this.#runs, paths);
    run.cause = cause ?? {
      reason: this.form.submission.isChecking ? 'submit' : 'manual',
    };
    const { host } = this.form;
    // Messages shown on a field may count in its validity: take them off first.
    const cleared = this.#view?.closeFieldErrors(this.form, paths) ?? [];
    if (!host.schema && !cleared.length) return this.#compute(run, undefined);
    return this.#loadThenCompute(run, cleared);
  }

  async #loadThenCompute(
    run: Run,
    cleared: readonly Promise<unknown>[],
  ): Promise<boolean> {
    this.#setPending(1);
    try {
      await Promise.all(cleared);
      const schema = await loadSchema(this.form.host);
      return await this.#compute(run, schema);
    } catch {
      return this.#apply(run, { '': [this.form.text('formCheckFailed')] });
    } finally {
      this.#setPending(-1);
    }
  }

  #compute(
    run: Run,
    schema: WarStandardSchema | undefined,
  ): boolean | Promise<boolean> {
    const check = createFormCheck(this.form, run, schema, this.results);
    const result = computeFormErrors(check);
    if (!isThenable(result)) return this.#apply(run, result, check);
    this.#setPending(1);
    return result
      .then((errors) => this.#apply(run, errors, check))
      .finally(() => this.#setPending(-1));
  }

  #setPending(change: number): void {
    this.pending += change;
    this.form.syncState();
  }

  /** Takes the answers that are still current. */
  #apply(run: Run, errors: WarFormErrors, check?: Partial<FormCheck>): boolean {
    const paths = run.paths;
    this.#runs.delete(run);
    this.#locale = getFormLocale(this.form.host);
    const isValid = !Object.keys({ ...errors, ...this.#unread }).length;
    // A newer check took over: drawing the old messages would mislead it.
    if (run.abort.signal.aborted) return isValid;
    this.notes.apply(paths, check?.notes ?? {});
    if (paths === undefined) {
      this.#found = errors;
      for (const group of this.form.groups) this.#checked.add(group.path);
    } else
      for (const path of paths) {
        this.#checked.add(path);
        delete this.#found[path];
        if (Object.hasOwn(errors, path)) this.#found[path] = errors[path]!;
      }
    for (const path of paths ?? this.form.groups.map((group) => group.path)) {
      this.debounce.seen.set(path, readFieldText(this.form, path));
      if (Object.hasOwn(errors, path)) this.wrong.add(path);
    }
    emitFieldsValidated(this.form, this.results, paths, errors, run.cause!);
    this.#emitAnnouncement(errors);
    void this.#renderView();
    this.form.syncState();
    return isValid;
  }

  /** Outside a submit, a new message is read once. */
  #emitAnnouncement(errors: WarFormErrors): void {
    if (this.form.submission.isChecking || !isShown(this.form)) return;
    const first = Object.entries(errors).find(
      ([path]) => !this.#shown.has(getErrorKey(path, errors[path]!)),
    );
    if (first) this.#view?.emitErrorAnnouncement(this.form, first[0], first[1]);
    else if (
      (this.form.host.validateOn ?? 'submit') !== 'submit' &&
      !this.#view
    )
      this.#announceLater = errors;
  }

  #announceLater: WarFormErrors | undefined;
  #shown = new Set<string>();
  #view: typeof import('./features/errors.js') | undefined;

  /** Draws again, after what may show has changed. */
  refresh(): void {
    void this.#renderView();
  }

  /** Shows the messages, loading the display the first time there is one. */
  async #renderView(): Promise<void> {
    if (!this.#view) {
      if (!Object.keys({ ...this.errors, ...this.notes.found }).length) return;
      this.#view = await this.form.loadErrorView();
      const later = Object.entries(this.#announceLater ?? {})[0];
      this.#announceLater = undefined;
      if (later)
        this.#view?.emitErrorAnnouncement(this.form, later[0], later[1]);
    }
    this.paint();
  }

  paint(): void {
    if (!this.#view || this.#isPainting) return;
    this.#isPainting = true;
    const isVisible = isShown(this.form);
    const errors = isVisible ? this.errors : {};
    this.#view.renderFieldErrors(this.form, errors);
    this.#view.renderNotes(this.form, isVisible ? this.notes.found : {});
    this.#shown = new Set(
      Object.entries(errors).map(([path, list]) => getErrorKey(path, list)),
    );
    this.#isPainting = false;
  }

  async getView(): Promise<typeof import('./features/errors.js') | undefined> {
    await this.#renderView();
    return this.#view;
  }
}
