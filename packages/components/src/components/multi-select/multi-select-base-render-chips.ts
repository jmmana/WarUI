import { type MultiSelectTagAction } from './ms-pointer.js';
import { getMultiSelectHost } from './multi-select-host.js';
import { tagAction, onTagContextMenu, renderTagMenu } from './multi-select-render-chips.js';
import { chipText, removeChip, editCreated, renderKeyHelp } from './multi-select-render-chips.js';
import { renderChips, onClear } from './multi-select-render-chips.js';
import { MultiSelectBasePointer } from './multi-select-base-pointer.js';

export class MultiSelectBaseRenderChips extends MultiSelectBasePointer {
  /** Runs a tag menu action on the tag at `index` (A13-F11). */
  tagAction(action: MultiSelectTagAction, index: number): boolean { return tagAction(getMultiSelectHost(this), action, index); }

  private onTagContextMenu(event: Event, index: number): void { onTagContextMenu(getMultiSelectHost(this), event, index); }

  private renderTagMenu() { return renderTagMenu(getMultiSelectHost(this)); }

  private chipText(value: unknown) { return chipText(getMultiSelectHost(this), value); }

  private removeChip(value: unknown, index: number): void { removeChip(getMultiSelectHost(this), value, index); }

  /** Moves a created chip back into the input for editing (F15). */
  editCreated(value: unknown): boolean { return editCreated(getMultiSelectHost(this), value); }

  private renderKeyHelp() { return renderKeyHelp(getMultiSelectHost(this)); }

  private renderChips(values: readonly unknown[]) { return renderChips(getMultiSelectHost(this), values); }

  private readonly onClear = (): void => onClear(getMultiSelectHost(this));
}
