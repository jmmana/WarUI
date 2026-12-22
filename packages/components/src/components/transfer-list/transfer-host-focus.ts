
/** Private members of WarTransferList in this purpose group, used by the extracted functions. */
export interface TransferFocusInternals {
  isKeyboard: boolean;
  fvCanon: unknown;
  fvSide: string;
  entering: Set<unknown>;
  appliedTokens: Set<string>;
  appliedClasses: WeakMap<Element, string[]>;
  resolvedThemeInternal: string | undefined;
  isThemeInit: boolean;
}
