import { type OptionItem } from '@warlockcode/warui-core/listbox/options';
import type { MultiSelectKeyRow } from './ms-docs.js';
import type { MultiSelectKeyMessageKey } from './ms-keys.js';
import { getMultiSelectHost } from './multi-select-host.js';
import { onKeydown } from './multi-select-on-keydown.js';
import { keyOfValue, groupKeyOf } from './multi-select-keyboard.js';
import { setKeyboardInset } from './multi-select-keyboard.js';
import { keyboardTable } from './multi-select-keyboard.js';
import { kbGroupOptions, kbGroupKeys, kbGroupChecked, activate, apple, keySay } from './multi-select-keyboard.js';
import { keyAction, onChipKeydown } from './multi-select-keyboard.js';
import { typeAhead } from './multi-select-keyboard.js';
import { MultiSelectBaseGroups } from './multi-select-base-groups.js';

export class MultiSelectBaseKeyboard extends MultiSelectBaseGroups {
  private keyOfValue(v: unknown): unknown { return keyOfValue(getMultiSelectHost(this), v); }

  /** Group key of an option item through groupBy. */
  private groupKeyOf(o: unknown): string | null | undefined { return groupKeyOf(getMultiSelectHost(this), o); }

  /** Sets the keyboard inset custom property from the layout and visual viewport heights (A23-F10). */
  setKeyboardInset(layoutHeight: number, visualHeight: number): number { return setKeyboardInset(getMultiSelectHost(this), layoutHeight, visualHeight); }

  /** Keyboard bindings for the guidance table (A26-F07). */
  keyboardTable(): readonly MultiSelectKeyRow[] { return keyboardTable(getMultiSelectHost(this)); }

  private kbGroupOptions(key: string): OptionItem<unknown>[] { return kbGroupOptions(getMultiSelectHost(this), key); }

  private kbGroupKeys(): string[] { return kbGroupKeys(getMultiSelectHost(this)); }

  private kbGroupChecked(key: string): 'true' | 'false' | 'mixed' { return kbGroupChecked(getMultiSelectHost(this), key); }

  private activate(index: number): void { activate(getMultiSelectHost(this), index); }

  private get apple(): boolean { return apple(getMultiSelectHost(this)); }

  /** Live-region text of a keyboard action (A12-F25). */
  private keySay(key: MultiSelectKeyMessageKey, params: Record<string, string | number> = {},): void { keySay(getMultiSelectHost(this), key, params); }

  private keyAction(event: KeyboardEvent) { return keyAction(getMultiSelectHost(this), event); }

  private readonly onChipKeydown = (event: KeyboardEvent, value: unknown, index: number,): void => onChipKeydown(getMultiSelectHost(this), event, value, index);

  private readonly onKeydown = (event: KeyboardEvent): void => onKeydown(getMultiSelectHost(this), event);

  /** Jumps to the next option starting with the typed prefix (F19). */
  typeAhead(char: string): number { return typeAhead(getMultiSelectHost(this), char); }
}
