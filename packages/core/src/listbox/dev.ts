/** Development warnings are suppressed when `NODE_ENV` is `production`. */
export function isDevelopment(): boolean {
  const env = (
    globalThis as { process?: { env?: Record<string, string | undefined> } }
  ).process?.env;
  return env?.['NODE_ENV'] !== 'production';
}
