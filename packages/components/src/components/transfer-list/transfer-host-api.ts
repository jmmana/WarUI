
/** Private members of WarTransferList in this purpose group, used by the extracted functions. */
export interface TransferApiInternals {
  lastQuery: Map<string, string>;
  searchSource: 'user' | 'api';
  sortSource: 'user' | 'api';
}
