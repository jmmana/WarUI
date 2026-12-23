/** The warnings and infos of a form: said beside the fields, blocking nothing. */
import { updateMessage, type MessageContext } from './form-messages.js';
import type { WarFormResult, WarFormSeverity } from './form-rule-types.js';

export class FormNotes {
  found: Record<string, WarFormResult[]> = {};

  /** Takes the answer of a run for its paths; undefined replaces everything. */
  apply(
    paths: ReadonlySet<string> | undefined,
    notes: Readonly<Record<string, WarFormResult[]>>,
  ): void {
    if (!paths) this.found = { ...notes };
    for (const path of paths ?? []) {
      delete this.found[path];
      if (Object.hasOwn(notes, path)) this.found[path] = notes[path]!;
    }
  }

  /** Moves every note to the new path of its field; undefined drops it. */
  move(getPath: (path: string) => string | undefined): void {
    this.found = Object.fromEntries(
      Object.entries(this.found).flatMap(([path, list]) => {
        const next = getPath(path);
        return next === undefined ? [] : [[next, list] as const];
      }),
    );
  }

  /** Writes the notes again in another language. */
  update(context: MessageContext): void {
    for (const [path, list] of Object.entries(this.found))
      this.found[path] = list.map((note) => updateMessage(note, context));
  }

  get(path: string, severity: WarFormSeverity): WarFormResult[] {
    return (this.found[path] ?? []).filter((n) => n.severity === severity);
  }

  get hasWarnings(): boolean {
    return Object.keys(this.found).some(
      (path) => this.get(path, 'warning').length,
    );
  }
}
