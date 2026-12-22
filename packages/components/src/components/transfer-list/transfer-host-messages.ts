
/** Private members of WarTransferList in this purpose group, used by the extracted functions. */
export interface TransferMessagesInternals {
  nfCache: Map<string, Intl.NumberFormat>;
  fallbacks: Map<string, { key: string; requested: string; from: string; }>;
}
