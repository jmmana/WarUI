export interface WarSignaturePadExport {
  /** Cuts the empty space around the ink. */
  trim?: boolean;
  padding?: number;
  /** Paints the background colour; the default is transparent. */
  background?: boolean;
  /** Writes signer, date and location under the ink. */
  stamp?: boolean;
  scale?: number;
}
