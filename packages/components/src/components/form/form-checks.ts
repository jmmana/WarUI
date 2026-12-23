/** When to check what, which answers are stale, and the messages in force. */
import { loadFeature } from '../../base/features.js';
import { getDisabledPaths } from './form-access.js';
import { isThenable } from '../../functions/misc/is-thenable.js';
import type { FormController } from './form-controller.js';
import { getMergedErrors, parseFormErrors } from './form-server-errors.js';
import {
  emitFieldsValidated,
  getRuleInput,
  hasRules,
} from './form-rule-run.js';
import type { WarFormResult } from './form-rule-types.js';
import { computeFormErrors } from './form-validation.js';
import type { WarFormErrors, WarStandardSchema } from './form-types.js';

interface Run {
  abort: AbortController;
  /** The paths this run still answers for; undefined means the whole form. */
  paths: Set<string> | undefined;
  /** True for a check the user did not ask for. */
  isAutomatic?: boolean;
}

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
  /** What each message stands for. */
  readonly results = new Map<string, WarFormResult>();
  pending = 0;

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
    const moveAll = (source: WarFormErrors): WarFormErrors =>
      Object.fromEntries(
        Object.entries(source).flatMap(([path, list]) => {
          const next = getPath(path);
          return next === undefined ? [] : [[next, list] as const];
        }),
      );
    this.abort();
    this.#found = moveAll(this.#found);
    this.#server = moveAll(this.#server);
    this.#unread = moveAll(this.#unread);
    const checked = [...this.#checked].map(getPath);
    this.#checked.clear();
    for (const path of checked) if (path !== undefined) this.#checked.add(path);
  }

  /** Forgets the messages of the fields at or below a path. */
  drop(isDropped: (path: string) => boolean): void {
    this.move((path) => (isDropped(path) ? undefined : path));
    this.paint();
  }

  clear(): void {
    this.abort();
    this.#found = {};
    this.#server = {};
    this.#unread = {};
    this.#checked.clear();
    this.paint();
  }

  abort(): void {
    for (const run of this.#runs) run.abort.abort();
    this.#runs.clear();
  }

  clearServerErrors(): void {
    this.#server = {};
  }

  /** Rechecks what a change can affect. */
  handleChange(path: string): Promise<unknown> | undefined {
    const hadServerError =
      Object.hasOwn(this.#server, path) || Object.hasOwn(this.#server, '');
    delete this.#server[path];
    delete this.#server[''];
    const paths = new Set(Object.keys(this.#found));
    // Rules that compare fields: recheck the ones already seen.
    for (const name of this.#checked)
      if (hasRules(this.form, name)) paths.add(name);
    if (this.form.host.validateOn === 'change' || this.#checked.has(path))
      paths.add(path);
    if (paths.size) return Promise.resolve(this.run(paths, true));
    if (hadServerError) {
      this.paint();
      this.form.syncState();
    }
    return undefined;
  }

  /** Checks again what was checked before, after the rules changed. */
  handleRulesChange(): void {
    const paths = [...this.#checked].filter(
      (path) => hasRules(this.form, path) || Object.hasOwn(this.#found, path),
    );
    if (paths.length) void this.run(new Set(paths), true);
  }

  /** Drops from older runs the paths a new one checks. */
  #createRun(paths: ReadonlySet<string> | undefined): Run {
    for (const run of this.#runs) {
      if (paths === undefined) run.paths = new Set();
      else for (const path of paths) run.paths?.delete(path);
      if (run.paths?.size !== 0) continue;
      run.abort.abort();
      this.#runs.delete(run);
    }
    const run = {
      abort: new AbortController(),
      paths: paths && new Set(paths),
    };
    this.#runs.add(run);
    return run;
  }

  /**
   * Checks paths, or everything. Returns whether the checked paths are valid; a
   * promise only when something is asynchronous, so plain submits stay native.
   */
  run(
    paths?: ReadonlySet<string>,
    isAutomatic = false,
  ): boolean | Promise<boolean> {
    const run = this.#createRun(paths);
    run.isAutomatic = isAutomatic;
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
      const schema = await this.#getSchema();
      return await this.#compute(run, schema);
    } catch {
      return this.#apply(run, { '': [this.form.text('formCheckFailed')] });
    } finally {
      this.#setPending(-1);
    }
  }

  async #getSchema(): Promise<WarStandardSchema | undefined> {
    const { host } = this.form;
    if (!host.schema) return undefined;
    const adapter = await loadFeature<typeof import('./features/schema.js')>(
      host,
      'schema',
    );
    if (!adapter) throw new Error('schema adapter');
    const locale = () => host.closest('[lang]')?.getAttribute('lang') ?? '';
    return adapter.resolveSchema(host.schema, locale);
  }

  #compute(
    run: Run,
    schema: WarStandardSchema | undefined,
  ): boolean | Promise<boolean> {
    const { host } = this.form;
    const result = computeFormErrors({
      groups: this.form.groups,
      paths: run.paths,
      skipped: host.validateDisabled
        ? this.form.values.detached
        : new Set([
            ...this.form.values.detached,
            ...getDisabledPaths(this.form),
          ]),
      isDisabledChecked: host.validateDisabled === true,
      values: this.form.getValues(),
      validators: host.validators,
      validate: host.validate,
      schema,
      text: this.form.text,
      messages: host.messages,
      signal: run.abort.signal,
      ...getRuleInput(this.form, this.results, run.isAutomatic),
    });
    if (!isThenable(result)) return this.#apply(run, result);
    this.#setPending(1);
    return result
      .then((errors) => this.#apply(run, errors))
      .finally(() => this.#setPending(-1));
  }

  #setPending(change: number): void {
    this.pending += change;
    this.form.syncState();
  }

  /** Takes the answers that are still current. */
  #apply(run: Run, errors: WarFormErrors): boolean {
    const paths = run.paths;
    this.#runs.delete(run);
    if (paths === undefined) {
      this.#found = errors;
      for (const group of this.form.groups) this.#checked.add(group.path);
    } else
      for (const path of paths) {
        this.#checked.add(path);
        delete this.#found[path];
        if (Object.hasOwn(errors, path)) this.#found[path] = errors[path]!;
      }
    emitFieldsValidated(this.form, this.results, paths, errors);
    this.#emitAnnouncement(errors);
    void this.#renderView();
    this.form.syncState();
    return !Object.keys({ ...errors, ...this.#unread }).length;
  }

  /** Outside a submit, a new message is read once. */
  #emitAnnouncement(errors: WarFormErrors): void {
    if (this.form.submission.isChecking) return;
    const first = Object.entries(errors).find(
      ([path]) => !this.#shown.has(getErrorKey(path, errors[path]!)),
    );
    if (first) this.#view?.emitErrorAnnouncement(this.form, first[0], first[1]);
    else if (this.form.host.validateOn !== 'submit' && !this.#view)
      this.#announceLater = errors;
  }

  #announceLater: WarFormErrors | undefined;
  #shown = new Set<string>();
  #view: typeof import('./features/errors.js') | undefined;

  /** Shows the messages, loading the display the first time there is one. */
  async #renderView(): Promise<void> {
    if (!this.#view) {
      if (!Object.keys(this.errors).length) return;
      this.#view = await this.form.loadErrorView();
      const later = Object.entries(this.#announceLater ?? {})[0];
      this.#announceLater = undefined;
      if (later)
        this.#view?.emitErrorAnnouncement(this.form, later[0], later[1]);
    }
    this.paint();
  }

  /** Draws the messages in force, if the display has loaded. */
  paint(): void {
    if (!this.#view || this.#isPainting) return;
    this.#isPainting = true;
    const errors = this.errors;
    this.#view.renderFieldErrors(this.form, errors);
    this.#shown = new Set(
      Object.entries(errors).map(([path, list]) => getErrorKey(path, list)),
    );
    this.#isPainting = false;
  }

  /** The loaded display, loading it when needed. */
  async getView(): Promise<typeof import('./features/errors.js') | undefined> {
    await this.#renderView();
    return this.#view;
  }
}
