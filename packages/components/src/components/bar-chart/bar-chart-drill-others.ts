/** The folded Others row of `war-bar-chart` drilldown. */
export const OTHERS = '__others';
export type Others = { [OTHERS]: { from: number; to: number; offset: number } };
/** Ises the others. */
export const isOthers = (datum: unknown): datum is Others =>
  Boolean(datum && typeof datum === 'object' && OTHERS in datum);
