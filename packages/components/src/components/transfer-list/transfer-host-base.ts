/** Protected members of the base classes that the extracted functions use. */
export interface TransferBaseInternals {
  readonly direction: "ltr" | "rtl";
  renderFeature: (name: string, ...args: unknown[]) => unknown;
}
