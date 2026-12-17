/** Module state shared by the audio-player behavior classes. */
export const ashared: { syncSeq: number; shared: { ctx: AudioContext, users: number } | undefined } = { syncSeq: 0, shared: undefined };
