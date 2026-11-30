import { tokenize, type TokenizeOptions } from './tokenizer.js';

export type EntryStatus = 'valid' | 'invalid' | 'pending';

export interface Entry<T> {
  id: string;
  /** Text as shown. */
  text: string;
  value: T;
  /** Typed by the user (not picked from the options). */
  created: boolean;
  status: EntryStatus;
  error?: string;
}

export type RejectReason =
  'empty' | 'duplicate' | 'invalid' | 'limit' | 'canceled' | 'failed';

export type AddResult<T> =
  | { status: 'added'; entry: Entry<T> }
  | { status: 'pending'; entry: Entry<T> }
  | {
      status: 'rejected';
      reason: RejectReason;
      text: string;
      message?: string;
    };

export interface PastePreview {
  accepted: string[];
  rejected: { text: string; reason: RejectReason }[];
}

export interface EntryModelConfig<T = string> extends TokenizeOptions {
  /** Key names that commit the typed text. Default `['Enter']` (plus delimiters while typing). */
  commitKeys?: readonly string[];
  /** Text cleanup before everything else. Default trims and collapses inner whitespace. */
  normalize?: (text: string) => string;
  /** Return an error message to reject the text. Runs after normalization. */
  validate?: (text: string) => string | undefined;
  /** Asynchronous validation; the entry is `pending` until it settles. */
  validateAsync?: (
    text: string,
    signal: AbortSignal,
  ) => Promise<string | undefined>;
  /** Milliseconds to wait before validating draft text with `validateDraft`. Default 300. */
  draftDebounceMs?: number;
  /** Builds the committed value from text. Default: the text itself. */
  create?: (text: string) => T;
  /** Persists a new item remotely; the entry is `pending` and rolled back if it rejects. */
  createAsync?: (text: string, signal: AbortSignal) => Promise<T>;
  /** Finds an existing option for the text: it is used instead of creating a new one. */
  findExisting?: (text: string) => { text: string; value: T } | undefined;
  /** Duplicates handling. Default `reject`. */
  duplicates?: 'reject' | 'allow';
  /** How duplicates are compared. Default: case-insensitive on normalized text. */
  compare?: (a: string, b: string) => boolean;
  /** Maximum number of created (not predefined) entries. */
  maxCreated?: number;
  /** Maximum number of entries in total. */
  maxEntries?: number;
  /** Keep invalid entries as error entries instead of rejecting them. Default `false`. */
  keepInvalid?: boolean;
  /** Receives text for live regions. */
  onAnnounce?: (message: string) => void;
  onChange?: (entries: readonly Entry<T>[]) => void;
  onReject?: (detail: {
    text: string;
    reason: RejectReason;
    message?: string;
  }) => void;
}

const defaultNormalize = (text: string): string =>
  text.trim().replace(/\s+/g, ' ');

/**
 * The list of values behind a free-solo or tokenizing field: tokenizes typed and pasted text,
 * normalizes, validates (sync and async), recognizes duplicates and existing options, enforces
 * limits and supports async creation with rollback.
 */
export class EntryModel<T = string> {
  private config: EntryModelConfig<T>;
  private list: Entry<T>[] = [];
  private counter = 0;
  private readonly controllers = new Map<string, AbortController>();
  private draft: {
    timer?: ReturnType<typeof setTimeout>;
    controller?: AbortController;
  } = {};

  constructor(config: EntryModelConfig<T> = {}) {
    this.config = config;
  }

  get entries(): readonly Entry<T>[] {
    return this.list;
  }

  /** Entries that count as committed values (valid, or pending creation). */
  get values(): T[] {
    return this.list.filter((e) => e.status !== 'invalid').map((e) => e.value);
  }

  get createdCount(): number {
    return this.list.filter((e) => e.created).length;
  }

  update(config: Partial<EntryModelConfig<T>>): void {
    this.config = { ...this.config, ...config };
  }

  /** Whether a key should commit the typed text. */
  isCommitKey(key: string): boolean {
    return (this.config.commitKeys ?? ['Enter']).includes(key);
  }

  /**
   * Called on every input change: completed tokens are added and the unfinished text is
   * returned for the input to keep. Does nothing during IME composition.
   */
  input(
    text: string,
    composing = false,
  ): { rest: string; results: AddResult<T>[] } {
    const { tokens, rest } = tokenize(
      text,
      { ...this.config, composing },
      false,
    );
    return { rest, results: tokens.map((token) => this.add(token)) };
  }

  /** Commits text on a commit key or blur: tokenized, every part added. */
  commit(text: string): AddResult<T>[] {
    return tokenize(text, this.config, true).tokens.map((token) =>
      this.add(token),
    );
  }

  /** Splits pasted text (CSV/quotes aware, newlines and tabs also separate) and adds all parts. */
  paste(text: string): AddResult<T>[] {
    return this.pasteTokens(text).map((token) => this.add(token));
  }

  /** What `paste` would do, without changing anything. */
  previewPaste(text: string): PastePreview {
    const preview: PastePreview = { accepted: [], rejected: [] };
    const seen: string[] = [];
    let created = this.createdCount;
    let total = this.list.length;
    for (const raw of this.pasteTokens(text)) {
      const normalized = (this.config.normalize ?? defaultNormalize)(raw);
      const reason = this.check(normalized, seen, created, total);
      if (reason) {
        preview.rejected.push({ text: normalized, reason });
        continue;
      }
      seen.push(normalized);
      total++;
      if (!this.config.findExisting?.(normalized)) created++;
      preview.accepted.push(normalized);
    }
    return preview;
  }

  /** Adds one entry from text. */
  add(raw: string): AddResult<T> {
    const text = (this.config.normalize ?? defaultNormalize)(raw);
    const existing = this.config.findExisting?.(text);
    const reason = this.check(
      text,
      [],
      this.createdCount,
      this.list.length,
      existing !== undefined,
    );
    if (reason === 'empty' || reason === 'duplicate' || reason === 'limit') {
      return this.reject(text, reason);
    }
    const message = this.config.validate?.(text);
    if (message !== undefined) {
      if (!this.config.keepInvalid)
        return this.reject(text, 'invalid', message);
      return this.push({
        text,
        value: this.make(text),
        created: true,
        status: 'invalid',
        error: message,
      });
    }
    const entry: Omit<Entry<T>, 'id'> = existing
      ? {
          text: existing.text,
          value: existing.value,
          created: false,
          status: 'valid',
        }
      : { text, value: this.make(text), created: true, status: 'valid' };
    if (!existing && (this.config.createAsync || this.config.validateAsync)) {
      return this.startAsync(text, entry);
    }
    const result = this.push(entry);
    this.say(existing ? `${existing.text} selected` : `${text} added`);
    return result;
  }

  remove(id: string): boolean {
    const index = this.list.findIndex((e) => e.id === id);
    if (index === -1) return false;
    this.controllers.get(id)?.abort();
    this.controllers.delete(id);
    const [gone] = this.list.splice(index, 1);
    this.changed();
    if (gone) this.say(`${gone.text} removed`);
    return true;
  }

  /**
   * Backspace on empty input: removes the last entry and returns its text so the input can
   * take it back for editing (`recall: true`), or just removes it.
   */
  removeLast(recall = false): string | undefined {
    const last = this.list[this.list.length - 1];
    if (!last) return undefined;
    this.remove(last.id);
    return recall ? last.text : undefined;
  }

  /** Replaces the text of an entry (inline editing), revalidating it. Invalid edits are refused. */
  edit(id: string, raw: string): AddResult<T> {
    const index = this.list.findIndex((e) => e.id === id);
    const current = this.list[index];
    if (!current) return { status: 'rejected', reason: 'canceled', text: raw };
    const text = (this.config.normalize ?? defaultNormalize)(raw);
    if (text === '') return this.reject(text, 'empty');
    const clash = this.list.some(
      (e) =>
        e.id !== id &&
        this.same(e.text, text) &&
        this.config.duplicates !== 'allow',
    );
    if (clash) return this.reject(text, 'duplicate');
    const message = this.config.validate?.(text);
    if (message !== undefined && !this.config.keepInvalid) {
      return this.reject(text, 'invalid', message);
    }
    const next: Entry<T> = {
      ...current,
      text,
      value: this.make(text),
      status: message === undefined ? 'valid' : 'invalid',
    };
    if (message === undefined) delete next.error;
    else next.error = message;
    this.list[index] = next;
    this.changed();
    return { status: 'added', entry: next };
  }

  clear(): void {
    for (const c of this.controllers.values()) c.abort();
    this.controllers.clear();
    this.list = [];
    this.changed();
  }

  /** Validates draft text (debounced). The callback gets the message, or `undefined` if fine. */
  validateDraft(text: string, done: (error: string | undefined) => void): void {
    if (this.draft.timer !== undefined) clearTimeout(this.draft.timer);
    this.draft.controller?.abort();
    const normalized = (this.config.normalize ?? defaultNormalize)(text);
    const sync = this.config.validate?.(normalized);
    if (sync !== undefined || !this.config.validateAsync || normalized === '') {
      done(normalized === '' ? undefined : sync);
      return;
    }
    const controller = new AbortController();
    this.draft.controller = controller;
    this.draft.timer = setTimeout(() => {
      this.config.validateAsync?.(normalized, controller.signal).then(
        (error) => {
          if (!controller.signal.aborted) done(error);
        },
        () => undefined,
      );
    }, this.config.draftDebounceMs ?? 300);
  }

  /** Cancels timers and pending requests. Call when the control is destroyed. */
  dispose(): void {
    if (this.draft.timer !== undefined) clearTimeout(this.draft.timer);
    this.draft.controller?.abort();
    for (const c of this.controllers.values()) c.abort();
    this.controllers.clear();
  }

  private pasteTokens(text: string): string[] {
    const base = this.config.delimiters ?? [','];
    const extra = ['\n', '\r\n', '\t', ';'];
    const delimiters = [...new Set([...base, ...extra])];
    return tokenize(text, { ...this.config, delimiters }, true).tokens;
  }

  private make(text: string): T {
    return this.config.create
      ? this.config.create(text)
      : (text as unknown as T);
  }

  private same(a: string, b: string): boolean {
    return this.config.compare
      ? this.config.compare(a, b)
      : a.toLowerCase() === b.toLowerCase();
  }

  private check(
    text: string,
    pending: readonly string[],
    created: number,
    total: number,
    isExisting = false,
  ): RejectReason | undefined {
    if (text === '') return 'empty';
    const { duplicates, maxEntries, maxCreated } = this.config;
    if (
      duplicates !== 'allow' &&
      (this.list.some((e) => this.same(e.text, text)) ||
        pending.some((p) => this.same(p, text)))
    ) {
      return 'duplicate';
    }
    if (maxEntries !== undefined && total >= maxEntries) return 'limit';
    if (!isExisting && maxCreated !== undefined && created >= maxCreated)
      return 'limit';
    return undefined;
  }

  private push(entry: Omit<Entry<T>, 'id'>): AddResult<T> {
    const full: Entry<T> = { id: `e${++this.counter}`, ...entry };
    this.list.push(full);
    this.changed();
    if (full.status === 'invalid')
      this.say(`${full.text}: ${full.error ?? 'invalid'}`);
    return { status: 'added', entry: full };
  }

  private startAsync(text: string, base: Omit<Entry<T>, 'id'>): AddResult<T> {
    const entry: Entry<T> = {
      id: `e${++this.counter}`,
      ...base,
      status: 'pending',
    };
    this.list.push(entry);
    this.changed();
    const controller = new AbortController();
    this.controllers.set(entry.id, controller);
    const settle = (patch: Partial<Entry<T>>): void => {
      const at = this.list.findIndex((e) => e.id === entry.id);
      if (at === -1 || controller.signal.aborted) return;
      this.list[at] = { ...entry, ...patch };
      this.controllers.delete(entry.id);
      this.changed();
    };
    const rollback = (error: unknown): void => {
      const at = this.list.findIndex((e) => e.id === entry.id);
      if (at === -1 || controller.signal.aborted) return;
      this.list.splice(at, 1);
      this.controllers.delete(entry.id);
      this.changed();
      const message = error instanceof Error ? error.message : undefined;
      this.config.onReject?.({
        text,
        reason: 'failed',
        ...(message ? { message } : {}),
      });
      this.say(`${text} could not be added`);
    };
    const run = async (): Promise<void> => {
      const problem = await this.config.validateAsync?.(
        text,
        controller.signal,
      );
      if (problem !== undefined) {
        if (this.config.keepInvalid)
          settle({ status: 'invalid', error: problem });
        else rollback(new Error(problem));
        return;
      }
      if (this.config.createAsync) {
        const value = await this.config.createAsync(text, controller.signal);
        settle({ status: 'valid', value });
      } else settle({ status: 'valid' });
      this.say(`${text} added`);
    };
    run().catch(rollback);
    return { status: 'pending', entry };
  }

  private reject(
    text: string,
    reason: RejectReason,
    message?: string,
  ): AddResult<T> {
    this.config.onReject?.({ text, reason, ...(message ? { message } : {}) });
    if (reason !== 'empty') this.say(message ?? `${text}: ${reason}`);
    return {
      status: 'rejected',
      reason,
      text,
      ...(message ? { message } : {}),
    };
  }

  private changed(): void {
    this.config.onChange?.(this.list);
  }

  private say(message: string): void {
    this.config.onAnnounce?.(message);
  }
}
