import type { WarCopyA11ySnapshot, CopyTranslateFn } from './copy-a11y.js';


export const MAX_LISTED_CHANGES = 4;

/** Gets state label. */
export function getStateLabel(
  state: 'idle' | 'success' | 'error',
  t: CopyTranslateFn,
): string {
  return state === 'success'
    ? t('copyButtonStateSuccess')
    : state === 'error'
      ? t('copyButtonStateError')
      : t('copyButtonStateIdle');
}

/** Produces a concise summary of what changed between two snapshots. */
export function computeChangeSummary(
  before: WarCopyA11ySnapshot,
  now: WarCopyA11ySnapshot,
  sensitive: boolean,
  t: CopyTranslateFn,
): string {
  const changes: string[] = computeChanges(before, now, t, sensitive);
  if (!changes.length) return t('copyButtonNoChanges');
  const listed = changes.slice(0, MAX_LISTED_CHANGES);
  if (changes.length > listed.length) {
    listed.push(
      t('copyButtonChangeMore', { n: changes.length - listed.length }),
    );
  }
  return t('copyButtonChanged', { changes: listed.join('; ') });
}

/** Computes changes for computeChangeSummary. */
export function computeChanges(before: WarCopyA11ySnapshot, now: WarCopyA11ySnapshot, t: CopyTranslateFn, sensitive: boolean) {
  const changes: string[] = [];
  if (before.name !== now.name) {
    changes.push(t('copyButtonChangeName', { name: now.name }));
  }
  if (before.state !== now.state) {
    changes.push(
      t('copyButtonChangeState', {
        from: getStateLabel(before.state, t),
        to: getStateLabel(now.state, t),
      })
    );
  }
  if (before.valueText !== now.valueText) {
    const delta = now.valueLength - before.valueLength;
    if (sensitive || delta === 0) {
      changes.push(t('copyButtonChangeContent'));
    } else if (delta > 0) {
      changes.push(t('copyButtonChangeContentMore', { n: delta }));
    } else {
      changes.push(t('copyButtonChangeContentFewer', { n: Math.abs(delta) }));
    }
  }
  if (now.count > before.count) {
    changes.push(
      t('copyButtonChangeCount', {
        delta: now.count - before.count,
        from: before.count,
        to: now.count,
      })
    );
  }
  if (before.disabled !== now.disabled) {
    changes.push(
      t(now.disabled ? 'copyButtonChangeDisabled' : 'copyButtonChangeEnabled')
    );
  }
  if (before.loading !== now.loading) {
    changes.push(
      t(now.loading ? 'copyButtonChangeLoading' : 'copyButtonChangeLoaded')
    );
  }
  return changes;
}
