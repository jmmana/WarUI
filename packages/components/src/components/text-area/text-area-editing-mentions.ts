import {
  DEFAULT_HISTORY_LIMIT,
  type ActiveMentionMatch,
  type WarTextAreaHistoryProgrammaticMode,
  type WarTextAreaMentionItem,
  type WarTextAreaMentionToken,
  type WarTextAreaMentionTrigger,
  type WarTextAreaTabBehavior,
} from './text-area-editing-types.js';

/** Normalizes `historyLimit` into a non-negative integer. @exception default-path */
export function resolveHistoryLimit(value: number | undefined): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return DEFAULT_HISTORY_LIMIT;
  }
  return Math.max(0, Math.floor(value));
}

/** Normalizes `historyProgrammatic` rule, defaulting to `'record'`. */
export function resolveHistoryProgrammatic(
  value: string | undefined,
): WarTextAreaHistoryProgrammaticMode {
  if (value === 'preserve' || value === 'reset' || value === 'record') {
    return value;
  }
  return 'record';
}

/** Normalizes `tabBehavior`, defaulting to `'focus'`. @exception default-path */
export function resolveTabBehavior(
  value: string | undefined,
): WarTextAreaTabBehavior {
  return value === 'indent' ? 'indent' : 'focus';
}

/** Normalizes trigger configuration from attribute or array. @exception default-path */
export function getNormalizedMentionTriggers(
  input: readonly (string | WarTextAreaMentionTrigger)[] | string | undefined,
  hasMentions: boolean,
): WarTextAreaMentionTrigger[] {
  const list: (string | WarTextAreaMentionTrigger)[] =
    typeof input === 'string'
      ? input
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean)
      : Array.isArray(input)
        ? (input as readonly (string | WarTextAreaMentionTrigger)[]).slice()
        : [];

  if (list.length === 0 && hasMentions) {
    return [{ trigger: '@' }, { trigger: '#' }];
  }

  const seen = new Set<string>();
  const result: WarTextAreaMentionTrigger[] = [];
  for (const item of list) {
    const config: WarTextAreaMentionTrigger | undefined =
      typeof item === 'string'
        ? item.trim()
          ? { trigger: item.trim() }
          : undefined
        : item && typeof item.trigger === 'string' && item.trigger.trim()
          ? { ...item, trigger: item.trigger.trim() }
          : undefined;
    if (!config || seen.has(config.trigger)) continue;
    seen.add(config.trigger);
    result.push(config);
  }
  return result;
}

/** Detects an active mention/tag trigger before the caret. */
export function resolveMentionTrigger(
  text: string,
  caret: number,
  triggers: readonly WarTextAreaMentionTrigger[],
): ActiveMentionMatch | undefined {
  if (triggers.length === 0 || caret <= 0 || caret > text.length) {
    return undefined;
  }
  const before = text.slice(0, caret);
  let best: ActiveMentionMatch | undefined;

  for (const config of triggers) {
    const idx = before.lastIndexOf(config.trigger);
    if (idx === -1) continue;
    const prevChar = idx > 0 ? before[idx - 1] : '';
    if (prevChar && !/[\s([\]{}"'.,;:]/.test(prevChar)) {
      continue;
    }
    const query = before.slice(idx + config.trigger.length);
    if (!config.allowSpaces && /\s/.test(query)) continue;
    if (/[\r\n]/.test(query)) continue;
    const minLen = config.minQueryLength ?? 0;
    if (query.length < minLen) continue;
    if (!best || idx > best.startIndex) {
      best = {
        triggerConfig: config,
        query,
        startIndex: idx,
        endIndex: caret,
      };
    }
  }
  return best;
}

/** Filters mention items by trigger and search query. */
export function getMentionItems(
  items: readonly WarTextAreaMentionItem[],
  query: string,
  trigger: string,
): WarTextAreaMentionItem[] {
  const needle = query.trim().toLowerCase();
  return items.filter((item) => {
    if (item.trigger && item.trigger !== trigger) return false;
    if (!needle) return true;
    const haystack = [
      item.label,
      item.value ?? '',
      item.description ?? '',
      item.id,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(needle);
  });
}

/** Reconciles tracked mention tokens after text changes, dropping deleted or modified tokens. */
export function getReconciledMentionTokens(
  tokens: readonly WarTextAreaMentionToken[],
  nextValue: string,
): WarTextAreaMentionToken[] {
  if (tokens.length === 0 || !nextValue) return [];
  const nextTokens: WarTextAreaMentionToken[] = [];
  let searchFrom = 0;

  for (const token of tokens) {
    if (nextValue.slice(token.start, token.end) === token.text) {
      nextTokens.push(token);
      searchFrom = Math.max(searchFrom, token.end);
      continue;
    }
    const foundAt = nextValue.indexOf(token.text, searchFrom);
    if (foundAt !== -1) {
      nextTokens.push({
        ...token,
        start: foundAt,
        end: foundAt + token.text.length,
      });
      searchFrom = foundAt + token.text.length;
    }
  }
  return nextTokens;
}

export { getNormalizedMentionTriggers as normalizeMentionTriggers };

export { getReconciledMentionTokens as reconcileMentionTokens };
