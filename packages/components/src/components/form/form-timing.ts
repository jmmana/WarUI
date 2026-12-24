/** Holds back the check of a field until its typing pauses. */
import { getValueIdentity } from './form-identity.js';
import type { FormController } from './form-controller.js';
import { getFormPathValue } from './form-path.js';

/** The pause a field asks for, in milliseconds; 0 checks at once. */
export const getDebounceMs = (form: FormController, path: string): number =>
  form.values.getRule(path)?.debounceMs ?? form.host.debounceMs ?? 0;

/** What a field holds, as text that can be compared. */
export const getFieldText = (
  form: FormController,
  path: string,
): string | undefined =>
  getValueIdentity(getFormPathValue(form.values.current, path));

export class FormDebounce {
  /** What each path held at its last check. */
  readonly seen = new Map<string, string | undefined>();
  readonly #held = new Map<
    string,
    { timer: ReturnType<typeof setTimeout>; run: () => void }
  >();

  /** Takes the paths that wait for a pause out of a run of `source`. */
  holdTyped(
    form: FormController,
    source: string,
    paths: Set<string>,
    run: (only: ReadonlySet<string>) => unknown,
  ): void {
    for (const path of paths) {
      const wait = getDebounceMs(form, path);
      if (!wait) continue;
      paths.delete(path);
      this.hold(path, wait, () => {
        // Back to what was checked: what is said of it still holds. A
        // dependent is asked again: its source is what changed.
        const now = getFieldText(form, path);
        const isSame = now !== undefined && this.seen.get(path) === now;
        if (path !== source || !isSame) void run(new Set([path]));
      });
    }
  }

  /** Runs `run` after `wait` ms without another call for the path. */
  hold(path: string, wait: number, run: () => void): void {
    clearTimeout(this.#held.get(path)?.timer);
    const timer = setTimeout(() => this.flush(path), wait);
    this.#held.set(path, { timer, run });
  }

  /** Runs what waits for a path, now. */
  flush(path: string): void {
    const held = this.#held.get(path);
    if (!held) return;
    this.cancel([path]);
    held.run();
  }

  /** Forgets what waits for these paths, or all of it. */
  cancel(paths?: Iterable<string>): void {
    for (const path of paths ?? [...this.#held.keys()]) {
      clearTimeout(this.#held.get(path)?.timer);
      this.#held.delete(path);
    }
  }
}
