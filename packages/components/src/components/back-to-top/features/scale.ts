/* eslint-disable @typescript-eslint/no-explicit-any */
/** Large-count handling: badge summarisation and section windowing (`max-points`). */
import {
  summariseBackToTopCount,
  windowBackToTopSections,
  type WarBackToTopCountSummary,
  type WarBackToTopWindowResult,
} from '../back-to-top-reliability.js';

type Host = Record<string, any>;

/** Summarisation details for `badge` when `maxPoints > 0`. */
export function badgeSummary(host: Host): WarBackToTopCountSummary {
  return summariseBackToTopCount(host['badge'] as number, {
    maxPoints: host['maxPoints'] as number,
    sampling: host['sampling'] as string,
    locale: host['effectiveLocale'] as string,
  });
}

/** Windows or samples the matched sections when `maxPoints > 0`. */
export function windowedSections(
  host: Host,
  all: Element[],
): WarBackToTopWindowResult<Element> {
  return windowBackToTopSections(all, {
    maxPoints: host['maxPoints'] as number,
    offset: host['windowOffset'] as number,
    method: host['sampling'] === 'window' ? 'window' : 'sample',
  });
}
