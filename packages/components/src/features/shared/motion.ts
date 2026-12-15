/** Whether motion should run: off for test mode, `animation="off"`, or reduced motion. */
export function motionEnabled(
  host: {
    testMode?: boolean;
    animation?: string | boolean | null;
    motion?: string | null;
  },
  win:
    | { matchMedia?: (query: string) => { matches: boolean } }
    | undefined = globalThis,
): boolean {
  if (host.testMode) return false;
  if (host.animation === false || host.animation === 'off') return false;
  if (host.motion === 'off' || host.motion === 'none') return false;
  if (host.motion === 'full') return true;
  return !win?.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

/** Sets `--war-motion-scale` to 0 or 1 on the host. */
export function applyMotion(
  host: { style: CSSStyleDeclaration } & Parameters<typeof motionEnabled>[0],
  win?: Parameters<typeof motionEnabled>[1],
): boolean {
  const on = motionEnabled(host, win);
  host.style.setProperty('--war-motion-scale', on ? '1' : '0');
  return on;
}
