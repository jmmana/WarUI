
/** Private members of WarTransferList in this purpose group, used by the extracted functions. */
export interface TransferDndInternals {
  sourceOrder: unknown[];
  say(kind: string, vars?: Record<string, string | number>): void;
}
