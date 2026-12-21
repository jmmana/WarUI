
/** Private members of WarTransferList in this purpose group, used by the extracted functions. */
export interface TransferLoadingInternals {
  excluded: Set<unknown>;
  allMatching: boolean;
  serverFilter(q: string): void;
}
