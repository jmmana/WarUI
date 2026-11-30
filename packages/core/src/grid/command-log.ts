import type { GridPipelineDescriptor } from './pipeline.js';
import type { GridSort } from './state.js';

export type GridCommand =
  | { readonly type: 'sort'; readonly sort: readonly GridSort[] }
  | { readonly type: 'selection'; readonly rowIds: readonly string[] }
  | {
      readonly type: 'column-width';
      readonly id: string;
      readonly width: number;
    }
  | {
      readonly type: 'focus';
      readonly rowId: string;
      readonly columnId: string;
    }
  | { readonly type: 'pipeline'; readonly config: GridPipelineDescriptor }
  | { readonly type: 'rows'; readonly rows: readonly object[] }
  | { readonly type: 'scroll'; readonly top: number; readonly left: number };

export interface GridCommandBatch {
  readonly schemaVersion: 1;
  readonly sequence: number;
  readonly commands: readonly GridCommand[];
}

export interface CommandLogOptions {
  readonly maxBatches?: number;
  readonly redact?: (command: GridCommand) => GridCommand | undefined;
}

/** @internal */
export function createCommandLog(
  config: boolean | CommandLogOptions,
  report: (error: unknown) => void,
) {
  const batches: GridCommandBatch[] = [];
  const redact = typeof config === 'object' ? config.redact : undefined;
  let replaying = false;
  let sequence = 0;
  let limit = typeof config === 'object' ? (config.maxBatches ?? 1000) : 1000;
  const trim = () => {
    if (batches.length > limit) batches.splice(0, batches.length - limit);
  };
  return {
    get enabled() {
      return !!config && !replaying;
    },
    commit(commands: readonly GridCommand[]): void {
      if (replaying || !config || !commands.length) return;
      const safe: GridCommand[] = [];
      for (const command of commands) {
        try {
          const redacted = redact ? redact(structuredClone(command)) : command;
          if (redacted)
            safe.push(JSON.parse(JSON.stringify(redacted)) as GridCommand);
        } catch (error) {
          report(error);
        }
      }
      if (safe.length) {
        batches.push({
          schemaVersion: 1,
          sequence: ++sequence,
          commands: safe,
        });
        trim();
      }
    },
    replay(work: () => void): void {
      const previous = replaying;
      replaying = true;
      try {
        work();
      } finally {
        replaying = previous;
      }
    },
    setLimit(maxBatches: number) {
      limit = maxBatches;
      trim();
    },
    read: (): readonly GridCommandBatch[] => structuredClone(batches),
    clear() {
      batches.length = 0;
    },
  };
}
