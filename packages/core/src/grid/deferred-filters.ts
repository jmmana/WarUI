/** Deferred filter application: edits go to a draft until applied or cancelled. */
export function createGridDeferredFilter<M>(
  initial: M,
  mode: 'immediate' | 'deferred' = 'deferred',
  onApply?: (m: M) => void,
) {
  let applied = initial;
  let draft = initial;
  return {
    get applied() {
      return applied;
    },
    get draft() {
      return draft;
    },
    get dirty() {
      return JSON.stringify(applied) !== JSON.stringify(draft);
    },
    setDraft(next: M) {
      draft = next;
      if (mode === 'immediate') this.applyFilter();
    },
    applyFilter() {
      applied = draft;
      onApply?.(applied);
    },
    cancelFilter() {
      draft = applied;
    },
  };
}
