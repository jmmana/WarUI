


/** Defaults shared by every player created afterwards. */
export const audioPlayerConfig: Record<string, unknown> = {};

export function audioPlayerConfigure(values: Record<string, unknown>): void {
  Object.assign(audioPlayerConfig, values);
}
