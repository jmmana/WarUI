import { getMultiSelectHost } from './multi-select-host.js';
import { runCommand } from './multi-select-open-state.js';
import { requestChange } from './multi-select-open-state.js';
import { MultiSelectBaseModel } from './multi-select-base-model.js';

export class MultiSelectBaseOpenState extends MultiSelectBaseModel {
  /** Runs a custom command by id with the current selection (F13). */
  runCommand(id: string): Promise<boolean> { return runCommand(getMultiSelectHost(this), id); }

  /** Applies a new value after an async confirmation; resolves false when refused or late (A19-F06). */
  requestChange(values: readonly unknown[], confirm: (proposed: readonly unknown[]) => Promise<boolean>,): Promise<boolean> { return requestChange(getMultiSelectHost(this), values, confirm); }
}
