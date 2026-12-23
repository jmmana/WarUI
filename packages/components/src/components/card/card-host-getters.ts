/** Private getters of WarCard. */
export interface CardHostGetters {
  readonly blocked: boolean;
  readonly actionable: boolean;
  readonly linkTarget: string;
  readonly metricsOn: boolean;
}
