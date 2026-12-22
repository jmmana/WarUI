
/** Private members of WarTransferList in this purpose group, used by the extracted functions. */
export interface TransferValidationInternals {
  syncHistory(): void;
  historyDetail(): Record<string, unknown>;
  schedulePersist(): void;
}
