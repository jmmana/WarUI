export type WarChatMotion = 'auto' | 'full' | 'reduced' | 'none';

/** Resolves `auto` against the user's reduced-motion preference. */
export function resolveChatMotion(
  motion: WarChatMotion,
): 'full' | 'reduced' | 'none' {
  if (motion === 'full' || motion === 'reduced' || motion === 'none')
    return motion;
  const reduce =
    typeof matchMedia === 'function' &&
    matchMedia('(prefers-reduced-motion: reduce)').matches;
  return reduce ? 'reduced' : 'full';
}

