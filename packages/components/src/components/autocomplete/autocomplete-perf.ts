

export interface AutoCompleteMetric {
  phase: 'open' | 'filter' | 'render' | 'scroll';
  ms: number;
  count?: number;
}

/** Opt-in timing collector with sampling and a rolling snapshot. */
export class AutoCompleteMetrics {
  private readonly samples: AutoCompleteMetric[] = [];
  enabled = false;
  sampleRate = 1;

  record(
    metric: AutoCompleteMetric,
    random: () => number = Math.random,
  ): boolean {
    if (!this.enabled || random() >= this.sampleRate) return false;
    this.samples.push(metric);
    if (this.samples.length > 200) this.samples.shift();
    return true;
  }

  snapshot(): Record<string, { count: number; avgMs: number; maxMs: number }> {
    const out: Record<string, { count: number; avgMs: number; maxMs: number }> =
      {};
    for (const s of this.samples) {
      const e = (out[s.phase] ??= { count: 0, avgMs: 0, maxMs: 0 });
      e.avgMs = (e.avgMs * e.count + s.ms) / (e.count + 1);
      e.count++;
      e.maxMs = Math.max(e.maxMs, s.ms);
    }
    return out;
  }

  reset(): void {
    this.samples.length = 0;
  }
}

export { AutoCompleteFilterMemo, createSearchKeys as autoCompleteBuildIndex, computeKeyMatches as autoCompleteSearchIndex, applyChunkedFilter as autoCompleteFilterChunked } from './autocomplete-filter-index.js';
