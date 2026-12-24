/** The messages of a form by where they came from, and what moves them. */
import {
  getMergedErrors,
  getMovedErrors,
  setFormError,
} from './form-server-errors.js';
import type { WarFormResult } from './form-rule-types.js';
import type { WarFormErrors } from './form-types.js';

export class FormMessageStore {
  /** From the rules. */
  found: WarFormErrors = {};
  /** From outside: errors, warnings and infos. */
  external: Record<string, WarFormResult[]> = {};
  /** Fields whose text could not be parsed. */
  unread: WarFormErrors = {};

  /** The messages of the severities that block, without repeats. */
  getAll(blocking: readonly string[]): WarFormErrors {
    const outside: WarFormErrors = {};
    for (const [path, list] of Object.entries(this.external))
      for (const { severity, message } of list)
        if (blocking.includes(severity)) setFormError(outside, path, message);
    return getMergedErrors([this.unread, outside, this.found]);
  }

  /** The messages from outside that block nothing. */
  getNotes(blocking: readonly string[]): Record<string, WarFormResult[]> {
    return Object.fromEntries(
      Object.entries(this.external).flatMap(([path, list]) => {
        const notes = list.filter((one) => !blocking.includes(one.severity));
        return notes.length ? [[path, notes] as const] : [];
      }),
    );
  }

  /** Moves every message to the new path of its field; undefined drops it. */
  move(getPath: (path: string) => string | undefined): void {
    this.found = getMovedErrors(this.found, getPath);
    this.external = Object.fromEntries(
      Object.entries(this.external).flatMap(([path, list]) => {
        const next = getPath(path);
        return next === undefined ? [] : [[next, list] as const];
      }),
    );
    this.unread = getMovedErrors(this.unread, getPath);
  }

  remove(path: string): void {
    delete this.found[path];
    delete this.external[path];
    delete this.unread[path];
  }

  clear(): void {
    this.found = {};
    this.external = {};
    this.unread = {};
  }
}
