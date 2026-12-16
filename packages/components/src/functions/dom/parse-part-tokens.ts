/** Runs the part tokens. */
export const parsePartTokens = (value: string | undefined) =>
  (value ?? '').split(/\s+/u).filter(Boolean);
