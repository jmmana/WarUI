import { type MultiSelectTagAction } from './ms-pointer.js';
import { getMultiSelectHost } from './multi-select-host.js';
import { handleTagAction } from './multi-select-render-chips.js';
import { handleEditCreated } from './multi-select-render-chips.js';
import { onClear } from './multi-select-render-chips.js';
import { MultiSelectBasePointer } from './multi-select-base-pointer.js';

export class MultiSelectBaseRenderChips extends MultiSelectBasePointer {
  /** Runs a tag menu action on the tag at `index` (A13-F11). */
  tagAction(action: MultiSelectTagAction, index: number): boolean { return handleTagAction(getMultiSelectHost(this), action, index); }

  /** Moves a created chip back into the input for editing (F15). */
  editCreated(value: unknown): boolean { return handleEditCreated(getMultiSelectHost(this), value); }

  private readonly onClear = (): void => onClear(getMultiSelectHost(this));
}
