/** Private getters of WarCard. */
export interface CardHostGetters {
  readonly working: boolean;
  readonly blocked: boolean;
  readonly actionable: boolean;
  readonly linkTarget: string;
  readonly loud: boolean;
  readonly metricsOn: boolean;
  readonly effectiveDensity: "compact" | "comfortable" | "spacious";
  readonly managedPlayback: boolean;
}
