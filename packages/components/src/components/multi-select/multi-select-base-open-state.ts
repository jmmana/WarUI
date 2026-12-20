import { type OptionItem } from '@warlockcode/warui-core/listbox/options';
import { getMultiSelectHost } from './multi-select-host.js';
import { runCommand } from './multi-select-open-state.js';
import { requestChange } from './multi-select-open-state.js';
import { afterStateChange } from './multi-select-open-state.js';
import { computeResults, computeResultsInner } from './multi-select-open-state.js';
import { setOpen } from './multi-select-open-state.js';
import { resultsMessage } from './multi-select-open-state.js';
import { MultiSelectBaseModel } from './multi-select-base-model.js';

export class MultiSelectBaseOpenState extends MultiSelectBaseModel {
  /** Runs a custom command by id with the current selection (F13). */
  runCommand(id: string): Promise<boolean> { return runCommand(getMultiSelectHost(this), id); }

  /** Applies a new value after an async confirmation; resolves false when refused or late (A19-F06). */
  requestChange(values: readonly unknown[], confirm: (proposed: readonly unknown[]) => Promise<boolean>,): Promise<boolean> { return requestChange(getMultiSelectHost(this), values, confirm); }

  private afterStateChange(): void { afterStateChange(getMultiSelectHost(this)); }

  private computeResults(): readonly OptionItem<unknown>[] { return computeResults(getMultiSelectHost(this)); }

  private computeResultsInner(): readonly OptionItem<unknown>[] { return computeResultsInner(getMultiSelectHost(this)); }

  private setOpen(open: boolean): void { setOpen(getMultiSelectHost(this), open); }

  /** Localised, pluralised result count for the live region (A14-F11, F12). */
  private resultsMessage(n: number): string { return resultsMessage(getMultiSelectHost(this), n); }
}
