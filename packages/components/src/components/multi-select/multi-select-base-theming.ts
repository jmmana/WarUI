import type { MultiSelectToken } from './ms-theme.js';
import { getMultiSelectHost } from './multi-select-host.js';
import { uiState, tokenManifest, contrastOf, headlessState, applySlots } from './multi-select-theming.js';
import { storeState, adapterNames } from './multi-select-theming.js';
import { MultiSelectBaseState } from './multi-select-base-state.js';

export class MultiSelectBaseTheming extends MultiSelectBaseState {
  /** Single resolved state with precedence disabled, readonly, loading, invalid, focused, filled (A16-F19). */
  get uiState(): string { return uiState(getMultiSelectHost(this)); }

  /** Token manifest for the theme editor and contrast checker (A17-F27). */
  tokenManifest(): readonly MultiSelectToken[] { return tokenManifest(getMultiSelectHost(this)); }

  /** WCAG contrast ratio of two colours given as 0-255 channels (A17-F27). */
  contrastOf(fg: readonly [number, number, number], bg: readonly [number, number, number],): number { return contrastOf(getMultiSelectHost(this), fg, bg); }

  /** State and per-part prop bags for a custom UI built on the field (A17-F20). */
  headlessState(): { isOpen: boolean; activeIndex: number; selected: readonly unknown[]; options: { id: string; label: string; selected: boolean; active: boolean; }[]; } { return headlessState(getMultiSelectHost(this)); }

  /** Applies classNames and slotStyles to the rendered parts (A17-F14, F15, F16). */
  private applySlots(): void { applySlots(getMultiSelectHost(this)); }

  private storeState() { return storeState(getMultiSelectHost(this)); }

  /** Adapter-specific names of one option or event (A21-F22). */
  adapterNames(prop: string, kind: 'option' | 'event' = 'option') { return adapterNames(getMultiSelectHost(this), prop, kind); }
}
