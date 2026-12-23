/** Private members the base classes of the text area share with each other and with the leaf. */
export interface WarTextAreaClassInternals {
  isFieldsetDisabled: boolean;
  isInitializedDefault: boolean;
  hasHadFocusOnDisconnect: boolean;
  readonly disposables: Set<() => void>;
}
