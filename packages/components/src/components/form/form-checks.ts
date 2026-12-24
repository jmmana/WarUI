/** When to check what, which answers are stale, and the messages in force. */
import { isThenable } from '../../functions/misc/is-thenable.js';
import type { FormController } from './form-controller.js';
import { FormMessageStore } from './form-message-store.js';
import {
  getBlocking,
  parseExternalErrors,
  applyClearPolicy,
} from './form-external.js';
import type { WarFormExternalOptions } from './form-option-types.js';
import {
  emitFieldsValidated,
  getChangePaths,
  createFormCheck,
  handleLocaleChange,
  hasRules,
  loadSchema,
  type RunCause,
} from './form-rule-run.js';
import type { WarFormResult } from './form-rule-types.js';
import { computeFormErrors, type FormCheck } from './form-validation.js';
import { FormNotes } from './form-notes.js';
import { getGroupPaths } from './form-field-groups.js';
import { createRun, type Run } from './form-runs.js';
import { FormPainter } from './form-painter.js';
import { FormAsync } from './form-async.js';
import { getFormLocale } from './form-locale.js';
import { FormDebounce, getFieldText } from './form-timing.js';
import type { WarFormErrors, WarStandardSchema } from './form-types.js';

export class FormChecks {
  readonly store = new FormMessageStore();
  /** Paths that have been checked once, so a change checks them again. */
  readonly checked = new Set<string>();
  readonly runs = new Set<Run>();
  /** What each field held when it was last left. */
  readonly left = new Map<string, string | undefined>();
  /** What each message stands for. */
  readonly results = new Map<string, WarFormResult>();
  pending = 0;
  readonly notes = new FormNotes();
  /** True once code asked to show what is wrong. */
  isRevealed = false;
  readonly debounce = new FormDebounce();
  readonly remote: FormAsync;
  /** Shows what the checks found. */
  readonly painter: FormPainter;
  /** Fields that have shown an error, for `lazyThenEager`. */
  readonly wrong = new Set<string>();

  constructor(readonly form: FormController) {
    this.remote = new FormAsync(form);
    this.painter = new FormPainter(form, this);
    this.notes.outside = () => this.store.getNotes(getBlocking(this.form));
  }

  /** The messages shown, from the rules and from the server. */
  get errors(): WarFormErrors {
    return this.store.getAll(getBlocking(this.form));
  }

  /** Messages from outside stay until their policy takes them off. */
  async setServerErrors(
    input: unknown,
    options: WarFormExternalOptions & { isMapped?: boolean } = {},
  ): Promise<void> {
    this.store.external = parseExternalErrors(this.form, input, {
      isMapped: false,
      ...options,
    });
    await this.painter.render();
    // Only for what a server said, not for what the form keeps itself.
    if (options.isMapped)
      this.form.emit('form-server-errors-applied', { errors: this.errors });
  }

  /** Flags a field whose text cannot be parsed; no message takes it off. */
  setParseError(path: string, message?: string): void {
    if (message === this.store.unread[path]?.[0]) return;
    if (message) this.store.unread[path] = [message];
    else delete this.store.unread[path];
    void this.painter.render();
    this.paint();
    this.form.syncState();
  }

  /** Moves every message to the new path of its field; undefined drops it. */
  move(getPath: (path: string) => string | undefined): void {
    this.abort();
    this.debounce.cancel();
    this.remote.cancel();
    this.store.move(getPath);
    this.notes.move(getPath);
    const checked = [...this.checked].map(getPath);
    this.checked.clear();
    for (const path of checked) if (path !== undefined) this.checked.add(path);
  }

  drop(isDropped: (path: string) => boolean): void {
    this.remote.cancel(this.remote.getPaths().filter(isDropped));
    this.move((path) => (isDropped(path) ? undefined : path));
    this.paint();
  }

  clear(): void {
    this.abort();
    this.debounce.cancel();
    this.wrong.clear();
    this.debounce.seen.clear();
    this.store.clear();
    this.checked.clear();
    this.left.clear();
    this.notes.own = {};
    this.paint();
  }

  abort(): void {
    for (const run of this.runs) run.abort.abort();
    this.runs.clear();
    this.remote.cancel();
  }

  /** The language the messages are written in. */
  locale: string | undefined;

  /** A new language writes the messages again; nothing is checked. */
  handleLocale(): void {
    handleLocaleChange(this.form);
  }

  /** Rechecks what a change can affect. */
  handleChange(path: string): Promise<unknown> | undefined {
    const hadServerError = applyClearPolicy(this.form, 'change', [path, '']);
    const paths = getChangePaths(this.form, path, this.checked, {
      ...this.store.found,
      ...this.notes.own,
    });
    // Their own value is as asked, so an answer on its way would be reused.
    for (const name of paths) if (name !== path) this.remote.cancel([name]);
    // Once per tick, however many fields were written.
    if (paths.delete(''))
      this.debounce.hold(
        '',
        0,
        () => void this.run(new Set(['']), { reason: 'change' }),
      );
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
    const groups = getGroupPaths(this.form, path).filter(
      (group) => this.form.host.groups![group.slice(1)]!.validateOn === 'blur',
    );
    if (groups.length) void this.run(new Set(groups), { reason: 'blur' });
    const seen = getFieldText(this.form, path);
    const isSame = seen !== undefined && this.left.get(path) === seen;
    if (this.checked.has(path) && isSame) return;
    this.left.set(path, seen);
    void this.run(new Set([path]), { reason: 'blur' });
  }

  /** Checks again what was checked before, after the rules changed. */
  handleRulesChange(): void {
    const paths = [...this.checked].filter(
      (path) =>
        hasRules(this.form, path) || Object.hasOwn(this.store.found, path),
    );
    if (paths.length) void this.run(new Set(paths), { reason: 'change' });
  }

  /** Runs the checks of a field again, after its async one failed or ran late. */
  retry(path: string): boolean | Promise<boolean> {
    return this.run(
      new Set([path]),
      { reason: 'manual' },
      this.remote.failed.has(path) &&
        this.remote.getSettings(path).asyncWhen !== 'always',
    );
  }

  /** Checks paths, or all; answers at once unless something is asynchronous. */
  run(
    paths?: ReadonlySet<string>,
    cause?: RunCause,
    isAsyncOnly = false,
    skipAsync = false,
  ): boolean | Promise<boolean> {
    this.debounce.cancel(paths);
    const run = createRun(this.runs, paths);
    run.isAsyncOnly = isAsyncOnly;
    run.skipAsync = skipAsync;
    run.cause = cause ?? {
      reason: this.form.submission.isChecking ? 'submit' : 'manual',
    };
    const { host } = this.form;
    // Messages shown on a field may count in its validity: take them off first.
    const cleared = this.painter.view?.closeFieldErrors(this.form, paths) ?? [];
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
    this.runs.delete(run);
    this.locale = getFormLocale(this.form.host);
    // A value whose answer never came was not checked: the form does not pass.
    const isValid =
      !check?.dropped &&
      !Object.keys({ ...errors, ...this.store.unread }).length;
    // A newer check took over: drawing the old messages would mislead it.
    if (run.abort.signal.aborted) return isValid;
    for (const path of check?.dropped ?? []) {
      paths?.delete(path);
      if (!paths && Object.hasOwn(this.store.found, path))
        errors[path] = this.store.found[path]!;
    }
    applyClearPolicy(
      this.form,
      'revalidate',
      paths ?? Object.keys(this.store.external),
    );
    this.notes.apply(paths, check?.notes ?? {});
    if (paths === undefined) {
      this.store.found = errors;
      for (const group of this.form.groups) this.checked.add(group.path);
    } else
      for (const path of paths) {
        this.checked.add(path);
        delete this.store.found[path];
        if (Object.hasOwn(errors, path)) this.store.found[path] = errors[path]!;
      }
    for (const path of paths ?? this.form.groups.map((group) => group.path)) {
      this.debounce.seen.set(path, getFieldText(this.form, path));
      if (Object.hasOwn(errors, path)) this.wrong.add(path);
    }
    emitFieldsValidated(this.form, this.results, paths, errors, run.cause!);
    this.painter.emitAnnouncement(errors);
    void this.painter.render();
    this.form.syncState();
    return isValid;
  }

  /** Draws again, after what may show has changed. */
  refresh(): void {
    void this.painter.render();
  }

  paint(): void {
    this.painter.paint();
  }

  getView(): ReturnType<FormPainter['getView']> {
    return this.painter.getView();
  }
}
