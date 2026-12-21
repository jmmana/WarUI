
/** Private members of WarTransferList in this purpose group, used by the extracted functions. */
export interface TransferFocusInternals {
  entering: Set<unknown>;
  themeSync(): void;
  tokenSync(): void;
  classSync(): void;
  styleSync(): void;
  animEnd(count: number): void;
}
