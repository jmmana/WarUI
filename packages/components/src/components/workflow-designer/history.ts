/** The undo and redo stacks: each entry is a flow before and after one edit. */
import type {
  WorkflowChangeReason,
  WorkflowHistoryEntry,
  WorkflowValue,
} from '@warlockcode/warui-core/workflow-designer/types';

export interface HistoryRecord {
  readonly label: string;
  readonly type: WorkflowChangeReason | 'transaction';
  readonly previous: WorkflowValue;
  readonly next: WorkflowValue;
  /** Edits with one key in quick succession become one entry. */
  readonly mergeKey?: string | undefined;
  /** What was selected when the edit was made. */
  readonly selection?: readonly string[] | undefined;
}

interface Stored extends HistoryRecord {
  readonly id: string;
  readonly timestamp: number;
  readonly affectedIds: readonly string[];
}

/** How long after an edit the next one with its key still joins it. */
const MERGE_TIME = 500;

type Describe = (entry: WorkflowHistoryEntry) => string;

/** Ids of the steps and connections that differ between two flows. */
function getAffectedIds(
  previous: WorkflowValue,
  next: WorkflowValue,
): string[] {
  const read = (value: WorkflowValue) =>
    new Map(
      [...value.steps, ...value.connections].map((item) => [
        item.id,
        JSON.stringify(item),
      ]),
    );
  const [before, after] = [read(previous), read(next)];
  return [...new Set([...before.keys(), ...after.keys()])].filter(
    (id) => before.get(id) !== after.get(id),
  );
}

export class WorkflowHistory {
  #entries: Stored[] = [];
  #cursor = 0;
  #count = 0;

  constructor(
    private readonly apply: (
      value: WorkflowValue,
      reason: 'undo' | 'redo',
    ) => boolean,
    private readonly changed: () => void,
    private readonly limit = 100,
  ) {}

  get canUndo(): boolean {
    return this.#cursor > 0;
  }

  get canRedo(): boolean {
    return this.#cursor < this.#entries.length;
  }

  get depth(): { undo: number; redo: number } {
    return {
      undo: this.#cursor,
      redo: this.#entries.length - this.#cursor,
    };
  }

  /** Adds an edit that has been applied; it empties the redo stack. */
  push(record: HistoryRecord): void {
    this.#entries.splice(this.#cursor);
    const last = this.#entries.at(-1);
    const timestamp = Date.now();
    const isJoined =
      record.mergeKey !== undefined &&
      last?.mergeKey === record.mergeKey &&
      timestamp - last.timestamp < MERGE_TIME;
    const previous = isJoined ? last.previous : record.previous;
    const selection = isJoined ? last.selection : record.selection;
    if (isJoined) this.#entries.pop();
    else this.#count += 1;
    this.#entries.push({
      ...record,
      previous,
      selection,
      id: `edit-${this.#count}`,
      timestamp,
      affectedIds: getAffectedIds(previous, record.next),
    });
    if (this.#entries.length > this.limit) this.#entries.shift();
    this.#cursor = this.#entries.length;
    this.changed();
  }

  clear(): void {
    this.#entries = [];
    this.#cursor = 0;
  }

  /** What was selected when an entry was made. */
  getSelection(id: string): readonly string[] | undefined {
    return this.#entries.find((entry) => entry.id === id)?.selection;
  }

  /** The entry an undo would take back. */
  undo(): WorkflowHistoryEntry | undefined {
    const entry = this.#entries[this.#cursor - 1];
    if (!entry || !this.apply(entry.previous, 'undo')) return undefined;
    this.#cursor -= 1;
    this.changed();
    return this.getEntry(entry.id);
  }

  redo(): WorkflowHistoryEntry | undefined {
    const entry = this.#entries[this.#cursor];
    if (!entry || !this.apply(entry.next, 'redo')) return undefined;
    this.#cursor += 1;
    this.changed();
    return this.getEntry(entry.id);
  }

  /** Frozen copies, oldest first; changing them changes nothing here. */
  getEntries(describe?: Describe): readonly WorkflowHistoryEntry[] {
    return Object.freeze(
      this.#entries.map((entry, index) =>
        this.#createCopy(entry, index < this.#cursor, describe),
      ),
    );
  }

  getEntry(id: string, describe?: Describe): WorkflowHistoryEntry | undefined {
    const index = this.#entries.findIndex((entry) => entry.id === id);
    const entry = this.#entries[index];
    return entry && this.#createCopy(entry, index < this.#cursor, describe);
  }

  #createCopy(
    { id, label, type, timestamp, affectedIds }: Stored,
    isApplied: boolean,
    describe: Describe | undefined,
  ): WorkflowHistoryEntry {
    const entry = Object.freeze({
      id,
      label,
      type,
      timestamp,
      affectedIds: Object.freeze([...affectedIds]),
      isApplied,
    });
    if (!describe) return entry;
    try {
      return Object.freeze({ ...entry, label: describe(entry) });
    } catch (error) {
      console.warn('war-workflow-designer: history.describe() threw', error);
      return entry;
    }
  }
}
