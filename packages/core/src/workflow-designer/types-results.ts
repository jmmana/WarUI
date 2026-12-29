/** What the designer reports back: history entries and deletions. */
import type { WorkflowChangeReason } from './types.js';

/** One edit of the history, as a read-only copy. */
export interface WorkflowHistoryEntry {
  readonly id: string;
  readonly label: string;
  /** The reason of the change, or `transaction`. */
  readonly type: WorkflowChangeReason | 'transaction';
  /** Milliseconds since 1970. */
  readonly timestamp: number;
  /** Steps and connections the edit added, removed or changed. */
  readonly affectedIds: readonly string[];
  /** False for an entry on the redo stack. */
  readonly isApplied: boolean;
}

/** What a deletion did. */
export interface WorkflowDeletionResult {
  readonly nodeIds: readonly string[];
  readonly edgeIds: readonly string[];
  /** Ids that may not be deleted. */
  readonly skippedIds: readonly string[];
  readonly unknownIds: readonly string[];
}
