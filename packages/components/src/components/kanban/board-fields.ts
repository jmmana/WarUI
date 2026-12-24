import type {
  KanbanAssignee,
  KanbanCard,
  KanbanLabel,
} from './kanban-types.js';

/** Returns a string field of a card, or undefined when it holds anything else. */
export function getStringField(
  card: KanbanCard,
  field: string,
): string | undefined {
  const value = Object.hasOwn(card, field) ? card[field] : undefined;
  return typeof value === 'string' ? value : undefined;
}

/** Returns the tags of a card, skipping empty and repeated ones. */
export function getCardLabels(
  card: KanbanCard,
  field = 'labels',
): KanbanLabel[] {
  const raw = Object.hasOwn(card, field) ? card[field] : undefined;
  if (!Array.isArray(raw)) return [];
  const tags = new Map<string, KanbanLabel>();
  for (const value of raw as unknown[]) {
    const entry =
      typeof value === 'string'
        ? { text: value }
        : (value as KanbanLabel | null);
    if (typeof entry?.text !== 'string' || !entry.text) continue;
    if (!tags.has(entry.text)) tags.set(entry.text, entry);
  }
  return [...tags.values()];
}

/** Returns the assignees of a card, ignoring entries with no name. */
export function getCardAssignees(card: KanbanCard): KanbanAssignee[] {
  const people = card['assignees'];
  if (!Array.isArray(people)) return [];
  return people.flatMap((person: unknown) => {
    if (typeof person === 'string') return person ? [{ name: person }] : [];
    const entry = person as KanbanAssignee | null;
    return typeof entry?.name === 'string' ? [entry] : [];
  });
}

/** Returns the due date of a card as a local date, or undefined when it has none. */
export function getCardDueDate(card: KanbanCard): Date | undefined {
  const value = getStringField(card, 'dueDate');
  if (!value) return undefined;
  const date = new Date(value.length === 10 ? `${value}T00:00:00` : value);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

/** Returns the progress of a card clamped to 0-100, or undefined when it has none. */
export function getCardProgress(card: KanbanCard): number | undefined {
  const value = card['progress'];
  return typeof value === 'number' && Number.isFinite(value)
    ? Math.round(Math.min(100, Math.max(0, value)))
    : undefined;
}
