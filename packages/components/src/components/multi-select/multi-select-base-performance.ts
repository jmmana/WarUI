import { type MultiSelectAdvisory } from './ms-perf.js';
import { getMultiSelectHost } from './multi-select-host.js';
import { mark, perfEntries, clearPerfMarks, advisories } from './multi-select-performance.js';
import { MultiSelectBaseOpenState } from './multi-select-base-open-state.js';

export class MultiSelectBasePerformance extends MultiSelectBaseOpenState {
  private mark(name: string): void { mark(getMultiSelectHost(this), name); }

  /** Marks recorded while perfMarks is on, newest last (A22-F20). */
  perfEntries(): readonly string[] { return perfEntries(getMultiSelectHost(this)); }

  /** Clears the marks this field recorded (A22-F20). */
  clearPerfMarks(): void { clearPerfMarks(getMultiSelectHost(this)); }

  /** Performance advisories for the current configuration when devWarnings is on (A22-F21). */
  advisories(): MultiSelectAdvisory[] { return advisories(getMultiSelectHost(this)); }
}
