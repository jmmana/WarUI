


/** Defaults shared by every player created afterwards. */
export const audioPlayerConfig: Record<string, unknown> = {};

/** Handles audio player configure. */
export function applyAudioPlayerConfigure(values: Record<string, unknown>): void {
  Object.assign(audioPlayerConfig, values);
}

/** Keeps the original public name audioPlayerConfigure as an alias of applyAudioPlayerConfigure. */
export { applyAudioPlayerConfigure as audioPlayerConfigure };
