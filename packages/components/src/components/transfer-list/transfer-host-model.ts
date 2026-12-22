import { type TransferEntry } from './transfer-model.js';
import { type TransferSelection } from './transfer-types.js';
import { type Buckets } from './transfer-data-types.js';

/** Private members of WarTransferList in this purpose group, used by the extracted functions. */
export interface TransferModelInternals {
  entries: TransferEntry[];
  byCanon: Map<unknown, TransferEntry>;
  isStale: boolean;
  isInited: boolean;
  uncontrolled: Buckets;
  selection: TransferSelection;
  anchor: Map<string, unknown>;
  focusInternal: Map<string, unknown>;
  pendingFocus: { side: string; canon: unknown; button?: string } | undefined;
  moved: Set<unknown>;
  lastIssues: string;
  lastMissing: string;
  isCountValid: boolean;
  live: string;
  typed: string;
  typedAt: number;
  readonly ids: string[];
  readonly multi: boolean;
  readonly shared: boolean;
}
