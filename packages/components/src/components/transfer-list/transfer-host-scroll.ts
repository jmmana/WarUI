
/** Private members of WarTransferList in this purpose group, used by the extracted functions. */
export interface TransferScrollInternals {
  scrollTopInternal: Map<string, number>;
  perf(type: string, ms: number, count: number): void;
}
