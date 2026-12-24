/** The messages of a form by where they came from, and what moves them. */
import { getMergedErrors, getMovedErrors } from './form-server-errors.js';
import type { WarFormErrors } from './form-types.js';

export class FormMessageStore {
  /** From the rules. */
  found: WarFormErrors = {};
  server: WarFormErrors = {};
  /** Fields whose text could not be parsed. */
  unread: WarFormErrors = {};

  /** The messages shown. */
  get all(): WarFormErrors {
    return getMergedErrors([this.unread, this.server, this.found]);
  }

  /** Moves every message to the new path of its field; undefined drops it. */
  move(getPath: (path: string) => string | undefined): void {
    this.found = getMovedErrors(this.found, getPath);
    this.server = getMovedErrors(this.server, getPath);
    this.unread = getMovedErrors(this.unread, getPath);
  }

  remove(path: string): void {
    delete this.found[path];
    delete this.server[path];
    delete this.unread[path];
  }

  clear(): void {
    this.found = {};
    this.server = {};
    this.unread = {};
  }
}
