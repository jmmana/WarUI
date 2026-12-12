import type { SortLevel } from './sort-level-limit.js';

export interface SortDraftIssue {
  readonly code: 'duplicate' | 'unknown-column' | 'locked';
  readonly columnId: string;
}

export interface SortDraft {
  /** Committed levels. Changed only by apply. */
  readonly committed: () => readonly SortLevel[];
  readonly draft: () => readonly SortLevel[];
  add(level: SortLevel): void;
  /** Adds a copy of a level as a draft entry after it. */
  duplicate(index: number): void;
  remove(index: number): boolean;
  move(from: number, to: number): boolean;
  validate(): readonly SortDraftIssue[];
  /** Commits the draft as one change when it is valid. */
  apply(): { applied: boolean; issues: readonly SortDraftIssue[] };
  /** Restores the committed levels and drops all draft edits. */
  cancel(): void;
}

export interface SortDraftOptions {
  readonly columns: readonly string[];
  readonly levels?: readonly SortLevel[];
  readonly onChange?: (levels: readonly SortLevel[]) => void;
}

export function createSortDraft(options: SortDraftOptions): SortDraft {
  let committed: SortLevel[] = [...(options.levels ?? [])];
  let draft: SortLevel[] = [...committed];
  const locked = (id: string) =>
    committed.some((l) => l.columnId === id && l.locked);
  const validate = (): SortDraftIssue[] => {
    const issues: SortDraftIssue[] = [];
    const seen = new Set<string>();
    for (const l of draft) {
      if (!options.columns.includes(l.columnId))
        issues.push({ code: 'unknown-column', columnId: l.columnId });
      else if (seen.has(l.columnId))
        issues.push({ code: 'duplicate', columnId: l.columnId });
      seen.add(l.columnId);
    }
    for (const l of committed)
      if (l.locked && !draft.some((d) => d.columnId === l.columnId))
        issues.push({ code: 'locked', columnId: l.columnId });
    return issues;
  };
  return {
    committed: () => committed,
    draft: () => draft,
    add(level) {
      draft = [...draft, level];
    },
    duplicate(index) {
      const level = draft[index];
      if (level)
        draft = [
          ...draft.slice(0, index + 1),
          { ...level, locked: false },
          ...draft.slice(index + 1),
        ];
    },
    remove(index) {
      const level = draft[index];
      if (!level || (level.locked && locked(level.columnId))) return false;
      draft = draft.filter((_, i) => i !== index);
      return true;
    },
    move(from, to) {
      if (from < 0 || from >= draft.length || to < 0 || to >= draft.length)
        return false;
      const next = [...draft];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item!);
      draft = next;
      return true;
    },
    validate,
    apply() {
      const issues = validate();
      if (issues.length > 0) return { applied: false, issues };
      committed = [...draft];
      options.onChange?.(committed);
      return { applied: true, issues };
    },
    cancel() {
      draft = [...committed];
    },
  };
}
