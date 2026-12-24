import type { OpenCriterion } from './examples.js';

export interface CriterionRow {
  text: string;
  state: 'met' | 'open' | 'pending';
  /** Why an open criterion is not met yet. */
  reason?: string;
}

/**
 * Rows of the acceptance criteria list of a feature page. With a specification every criterion is listed;
 * without one only the open ones are, by their number.
 */
export function listCriteria(
  criteria: readonly string[] | undefined,
  open: readonly OpenCriterion[] | undefined,
  shipped: boolean,
): CriterionRow[] {
  const reasons = new Map(open?.map((item) => [item.index, item.reason]));
  const toRow = (text: string, index: number): CriterionRow => {
    const reason = reasons.get(index);
    if (reason !== undefined) return { text, state: 'open', reason };
    return { text, state: shipped ? 'met' : 'pending' };
  };
  if (criteria?.length) return criteria.map((text, at) => toRow(text, at + 1));
  return [...reasons.keys()]
    .sort((a, b) => a - b)
    .map((index) => toRow(`Criterion ${index}`, index));
}
