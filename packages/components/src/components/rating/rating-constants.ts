
export const keyboardSteps: Readonly<Record<string, number>> = {
  ArrowUp: 1,
  ArrowDown: -1,
  PageUp: 2,
  PageDown: -2,
};

export const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

/** Development diagnostics are never reported when `NODE_ENV` is `production`. */
export function notProduction(): boolean {
  const env = (
    globalThis as { process?: { env?: Record<string, string | undefined> } }
  ).process?.env;
  return env?.['NODE_ENV'] !== 'production';
}
