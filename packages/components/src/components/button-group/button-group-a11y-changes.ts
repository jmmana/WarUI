import { type ButtonGroupA11ySnapshot, type ButtonGroupA11yMessages, DEFAULT_MESSAGES, type ButtonGroupItemSnapshot } from './button-group-a11y-announce.js';
import { computeSummarizeChangeList } from './button-group-a11y-keyboard.js';

/**
 * Summarises changes between two snapshots in concise, screen-reader-friendly words.
 */
export function getChangeSummary(
  previous: ButtonGroupA11ySnapshot,
  current: ButtonGroupA11ySnapshot,
  messages: Partial<ButtonGroupA11yMessages> = {},
): string {
  const m = { ...DEFAULT_MESSAGES, ...messages };
  const parts: string[] = [];

  if (previous.disabled !== current.disabled) {
    parts.push(current.disabled ? m.nowDisabled : m.nowEnabled);
  }

  const prevByKey = new Map<string, ButtonGroupItemSnapshot>();
  for (const item of previous.items) {
    prevByKey.set(`${item.value}::${item.label}`, item);
  }
  const currByKey = new Map<string, ButtonGroupItemSnapshot>();
  for (const item of current.items) {
    currByKey.set(`${item.value}::${item.label}`, item);
  }

  const added: string[] = [];
  for (const [key, item] of currByKey) {
    if (!prevByKey.has(key)) added.push(item.label);
  }
  const removed: string[] = [];
  for (const [key, item] of prevByKey) {
    if (!currByKey.has(key)) removed.push(item.label);
  }

  if (added.length > 0) {
    parts.push(computeSummarizeChangeList('Added', added, 'buttons added'));
  }
  if (removed.length > 0) {
    parts.push(computeSummarizeChangeList('Removed', removed, 'buttons removed'));
  }

  const newlySelected: string[] = [];
  const newlyDeselected: string[] = [];
  const badgeChanges: string[] = [];

  syncCurrByKey(currByKey, prevByKey, newlySelected, newlyDeselected, badgeChanges, parts);
  parts.push(...badgeChanges);

  return parts.length > 0 ? parts.join('. ') : m.noChanges;
}


/** Syncs curr by key for changeSummary. */
function syncCurrByKey(currByKey: Map<string, ButtonGroupItemSnapshot>, prevByKey: Map<string, ButtonGroupItemSnapshot>, newlySelected: string[], newlyDeselected: string[], badgeChanges: string[], parts: string[]) {
  for (const [key, curr] of currByKey) {
    const prev = prevByKey.get(key);
    const wasSelected = prev ? prev.selected || Boolean(prev.pressed) : false;
    const isSelected = curr.selected || Boolean(curr.pressed);
    if (isSelected && !wasSelected) newlySelected.push(curr.label);
    else if (prev && !isSelected && wasSelected) newlyDeselected.push(curr.label);

    if (prev && prev.badge !== curr.badge) {
      const prevNum = Number(prev.badge);
      const currNum = Number(curr.badge);
      if (prev.badge !== undefined &&
        curr.badge !== undefined &&
        Number.isFinite(prevNum) &&
        Number.isFinite(currNum) &&
        prev.badge.trim() !== '' &&
        curr.badge.trim() !== '') {
        const delta = currNum - prevNum;
        if (delta > 0) {
          badgeChanges.push(
            `${curr.label} increased by ${delta} (${prevNum} to ${currNum})`
          );
        } else if (delta < 0) {
          badgeChanges.push(
            `${curr.label} decreased by ${Math.abs(delta)} (${prevNum} to ${currNum})`
          );
        }
      } else if (curr.badge) {
        badgeChanges.push(`${curr.label} badge changed to ${curr.badge}`);
      } else {
        badgeChanges.push(`${curr.label} badge cleared`);
      }
    }
  }

  if (newlySelected.length > 0) {
    parts.push(computeSummarizeChangeList('Selected', newlySelected, 'items selected'));
  }
  if (newlyDeselected.length > 0) {
    parts.push(
      computeSummarizeChangeList('Deselected', newlyDeselected, 'items deselected')
    );
  }
}

/**
 * Resolves space-separated element IDs in `doc` into one trimmed text string.
 */
export function resolveExternalIds(
  doc: Document | undefined,
  ids: string | null | undefined,
): string {
  if (!doc || !ids) return '';
  return ids
    .trim()
    .split(/\s+/)
    .map((id) => doc.getElementById(id)?.textContent?.trim() ?? '')
    .filter(Boolean)
    .join(' ');
}
