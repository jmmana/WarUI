/** Shared shapes of the benchmark pages. */

export interface ScenarioInfo {
  id: string;
  title: string;
  unit: 'ms' | 'MB' | 'KB';
  /** Size of the generated document or graph. */
  size: number;
  /** How much slower a median may get before it is flagged, as a fraction. */
  limit: number;
  workload: string;
}

export interface Scenario extends ScenarioInfo {
  /** One sample, or null when this browser cannot measure it. */
  measure(host: HTMLElement, seed: number): Promise<number | null>;
}

export interface Summary {
  scenario: string;
  samples: number;
  /** Every counted sample, in the order it was taken. */
  raw?: number[];
  median: number;
  p95: number;
  low: number;
  high: number;
}

export interface Result extends Summary {
  unsupported?: boolean;
  warnings?: string[];
}
