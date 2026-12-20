import type { MultiSelectKeyRow } from './ms-docs.js';
import type { MultiSelectKeyMessageKey } from './ms-keys.js';
import { getMultiSelectHost } from './multi-select-host.js';
import { handleKeydown } from './multi-select-on-keydown.js';
import { setKeyboardInset } from './multi-select-keyboard.js';
import { keyboardTable } from './multi-select-keyboard.js';
import { apple, keySay } from './multi-select-keyboard.js';
import { keyAction, handleChipKeydown } from './multi-select-keyboard.js';
import { typeAhead } from './multi-select-keyboard.js';
import { MultiSelectBaseGroups } from './multi-select-base-groups.js';

export class MultiSelectBaseKeyboard extends MultiSelectBaseGroups {

  /** Sets the keyboard inset custom property from the layout and visual viewport heights (A23-F10). */
  setKeyboardInset(layoutHeight: number, visualHeight: number): number { return setKeyboardInset(getMultiSelectHost(this), layoutHeight, visualHeight); }

  /** Keyboard bindings for the guidance table (A26-F07). */
  keyboardTable(): readonly MultiSelectKeyRow[] { return keyboardTable(); }

  private get apple(): boolean { return apple(); }

  /** Live-region text of a keyboard action (A12-F25). */
  private keySay(key: MultiSelectKeyMessageKey, params: Record<string, string | number> = {},): void { keySay(getMultiSelectHost(this), key, params); }

  private keyAction(event: KeyboardEvent) { return keyAction(getMultiSelectHost(this), event); }

  private readonly handleChipKeydownEvent = (event: KeyboardEvent, value: unknown, index: number,): void => handleChipKeydown(getMultiSelectHost(this), event, value, index);

  private readonly handleKeydownEvent = (event: KeyboardEvent): void => handleKeydown(getMultiSelectHost(this), event);

  /** Jumps to the next option starting with the typed prefix (F19). */
  typeAhead(char: string): number { return typeAhead(getMultiSelectHost(this), char); }
}
