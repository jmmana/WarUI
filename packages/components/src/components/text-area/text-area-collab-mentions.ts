import type {
  WarTextAreaMentionToken,
  WarTextAreaMentionItem,
  WarTextAreaMentionTrigger,
} from './text-area-editing-helpers.js';
import type { WarTextAreaResolvedMention } from './text-area-collab-types.js';


interface MentionRange {
  start: number;
  end: number;
}

interface MentionGroup {
  id: string;
  label: string;
  trigger: string;
  text: string;
  occurrences: MentionRange[];
  renamed?: boolean;
  deleted?: boolean;
  data?: Record<string, unknown>;
}

/** Merges the explicit catalog and the trigger item lists into one lookup by ID. */
function buildMentionCatalog(
  catalogItems: readonly WarTextAreaMentionItem[],
  triggers: readonly WarTextAreaMentionTrigger[],
): Map<string, WarTextAreaMentionItem> {
  const byId = new Map<string, WarTextAreaMentionItem>();
  for (const item of catalogItems) {
    byId.set(item.id, item);
  }
  for (const trig of triggers) {
    for (const item of trig.items ?? []) {
      if (!byId.has(item.id)) byId.set(item.id, item);
    }
  }
  return byId;
}

/** Groups the tracked tokens whose text still matches the value and records the ranges they occupy. */
function groupTrackedMentions(
  text: string,
  tokens: readonly WarTextAreaMentionToken[],
  byId: Map<string, WarTextAreaMentionItem>,
  grouped: Map<string, MentionGroup>,
  occupied: MentionRange[],
): void {
  const hasCatalog = byId.size > 0;
  for (const token of tokens) {
    if (text.slice(token.start, token.end) !== token.text) continue;
    occupied.push({ start: token.start, end: token.end });
    const catalogMatch = byId.get(token.id);
    const renamed = Boolean(catalogMatch && catalogMatch.label !== token.label);
    const deleted = hasCatalog && !catalogMatch;
    const existing = grouped.get(token.id);
    if (existing) {
      existing.occurrences.push({ start: token.start, end: token.end });
    } else {
      grouped.set(token.id, {
        id: token.id,
        label: token.label,
        trigger: token.trigger,
        text: token.text,
        occurrences: [{ start: token.start, end: token.end }],
        ...(renamed ? { renamed: true } : {}),
        ...(deleted ? { deleted: true } : {}),
        ...((catalogMatch?.data ?? token.data)
          ? { data: catalogMatch?.data ?? token.data }
          : {}),
      });
    }
  }
}

/** Finds the occurrences of a candidate that sit on word boundaries and overlap no occupied range, occupying them. */
function findLiteralOccurrences(
  text: string,
  candidate: string,
  occupied: MentionRange[],
): MentionRange[] {
  const found: MentionRange[] = [];
  let searchFrom = 0;
  while (searchFrom < text.length) {
    const foundAt = text.indexOf(candidate, searchFrom);
    if (foundAt === -1) break;
    const endAt = foundAt + candidate.length;
    const prevChar = foundAt > 0 ? text[foundAt - 1]! : '';
    const nextChar = endAt < text.length ? text[endAt]! : '';
    const validBoundary =
      (!prevChar || /[\s([\]{}"'.,;:]/.test(prevChar)) &&
      (!nextChar || /[\s.,;:!?)\]}'"]/.test(nextChar));
    const overlaps = occupied.some(
      (r) => !(endAt <= r.start || foundAt >= r.end),
    );
    if (validBoundary && !overlaps) {
      occupied.push({ start: foundAt, end: endAt });
      found.push({ start: foundAt, end: endAt });
    }
    searchFrom = endAt;
  }
  return found;
}

/** Resolves literal trigger+name mentions in text that the token list does not track. */
function groupLiteralMentions(
  text: string,
  allCatalog: readonly WarTextAreaMentionItem[],
  triggers: readonly WarTextAreaMentionTrigger[],
  grouped: Map<string, MentionGroup>,
  occupied: MentionRange[],
): void {
  const triggerChars =
    triggers.length > 0 ? triggers.map((t) => t.trigger) : ['@', '#'];
  for (const item of allCatalog) {
    const trig = item.trigger ?? triggerChars[0] ?? '@';
    const candidates = [
      `${trig}${item.value ?? item.label}`,
      `${trig}${item.label}`,
    ];
    for (const candidate of new Set(candidates)) {
      if (!candidate || candidate.length <= trig.length) continue;
      for (const range of findLiteralOccurrences(text, candidate, occupied)) {
        const existing = grouped.get(item.id);
        if (existing) {
          existing.occurrences.push(range);
        } else {
          grouped.set(item.id, {
            id: item.id,
            label: item.label,
            trigger: trig,
            text: candidate,
            occurrences: [range],
            ...(item.data ? { data: item.data } : {}),
          });
        }
      }
    }
  }
}

/** Resolves tracked and matched mentions into stable IDs while preserving display names. */
export function resolveMentionsFromText(
  text: string,
  tokens: readonly WarTextAreaMentionToken[],
  catalogItems: readonly WarTextAreaMentionItem[],
  triggers: readonly WarTextAreaMentionTrigger[],
): WarTextAreaResolvedMention[] {
  const byId = buildMentionCatalog(catalogItems, triggers);
  const grouped = new Map<string, MentionGroup>();
  const occupied: MentionRange[] = [];
  groupTrackedMentions(text, tokens, byId, grouped, occupied);
  const allCatalog = [...byId.values()];
  if (allCatalog.length > 0 && text.length > 0) {
    groupLiteralMentions(text, allCatalog, triggers, grouped, occupied);
  }
  return [...grouped.values()].map((entry) => ({
    ...entry,
    occurrences: [...entry.occurrences].sort((a, b) => a.start - b.start),
  }));
}
