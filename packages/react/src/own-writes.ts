/**
 * A wrapper puts the app's value back after a change. Elements can report that
 * write at once or in the update that follows, and report again when the app
 * then accepts the choice. Neither report is a choice of the user.
 */
export interface OwnWrites {
  /** Call before putting `value` back in the property `name` of `node`. */
  restore(node: HTMLElement, name: string, value: unknown): void;
  /** Call before writing a new render's `value` to the property `name`. */
  apply(node: HTMLElement, name: string, value: unknown): void;
  /** Whether `event` only reports a value the wrapper is writing. */
  isEcho(event: Event): boolean;
}

/** Arrays match item by item: elements report a copy of the list they were given. */
function isSameWritten(written: unknown, reported: unknown): boolean {
  if (!Array.isArray(written) || !Array.isArray(reported)) return Object.is(written, reported);
  return written.length === reported.length && written.every((item, at) => Object.is(item, reported[at]));
}

/** Reads the property `name` of an element. */
function readProperty(node: HTMLElement, name: string): unknown {
  return (node as unknown as Record<string, unknown>)[name];
}

/** Creates the record of one wrapper instance. */
export function createOwnWrites(): OwnWrites {
  const writing = new Map<string, unknown>();
  /** What the user had chosen when the old value was put back. */
  const undone = new Map<string, unknown>();

  // The element reports during the write or in the update it schedules, so that
  // update is read after the write. No user input is handled before it ends:
  // nothing the user does is lost.
  const ignore = (node: HTMLElement, name: string, value: unknown) => {
    writing.set(name, value);
    queueMicrotask(() => {
      const done = (node as { updateComplete?: Promise<unknown> }).updateComplete;
      void Promise.resolve(done).then(() => {
        if (writing.get(name) === value) writing.delete(name);
      });
    });
  };

  return {
    restore(node, name, value) {
      const chosen = readProperty(node, name);
      // Writing what the element already holds raises nothing to ignore.
      if (isSameWritten(value, chosen)) return;
      undone.set(name, chosen);
      ignore(node, name, value);
    },
    apply(node, name, value) {
      if (value === undefined || !undone.has(name)) return;
      // The app accepted: writing the choice again is the second half of the restore.
      if (isSameWritten(value, undone.get(name)) && !isSameWritten(value, readProperty(node, name))) {
        ignore(node, name, value);
      }
      undone.delete(name);
    },
    isEcho(event) {
      const detail = (event as CustomEvent<Record<string, unknown> | null>).detail;
      if (!detail) return false;
      return [...writing].some(([name, value]) => name in detail && isSameWritten(value, detail[name]));
    },
  };
}
