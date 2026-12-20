import { type OptionItem } from '@warlockcode/warui-core/listbox/options';
import { getMultiSelectHost } from './multi-select-host.js';
import { treeIndent, renderLabel, renderOption, renderLeading, renderDivider } from './multi-select-render-options.js';
import { bulkPressed, unresolvedMark } from './multi-select-render-options.js';
import { MultiSelectBaseRenderGroups } from './multi-select-base-render-groups.js';

export class MultiSelectBaseRenderOptions extends MultiSelectBaseRenderGroups {
  /** Indent in px of a tree option row (F16). */
  private treeIndent(option: OptionItem<unknown>): number { return treeIndent(getMultiSelectHost(this), option); }

  private renderLabel(option: OptionItem<unknown>) { return renderLabel(getMultiSelectHost(this), option); }

  private renderOption(option: OptionItem<unknown>, position?: { index: number; total: number; height: number },) { return renderOption(getMultiSelectHost(this), option, position); }

  private renderLeading(option: OptionItem<unknown>) { return renderLeading(getMultiSelectHost(this), option); }

  private renderDivider(option: OptionItem<unknown>) { return renderDivider(getMultiSelectHost(this), option); }

  private bulkPressed(): string { return bulkPressed(getMultiSelectHost(this)); }

  private unresolvedMark(value: unknown): string | undefined { return unresolvedMark(getMultiSelectHost(this), value); }
}
