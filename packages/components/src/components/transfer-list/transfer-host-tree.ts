
/** Private members of WarTransferList in this purpose group, used by the extracted functions. */
export interface TransferTreeInternals {
  tree: Map<unknown, { depth: number; parent: unknown; children: unknown[]; }>;
  expandedInternal: Set<unknown> | undefined;
  collapsedInternal: Map<string, Set<string>>;
  isNarrow: boolean;
  failedImages: Set<unknown>;
}
