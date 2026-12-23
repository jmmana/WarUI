/** A username field checked by a server that is only simulated. */
export const wait = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

const TAKEN = new Set(['admin', 'root']);

/** Answers after `latency` ms, unless told to stop first. */
export async function askServer(
  name: unknown,
  latency: number,
  signal: AbortSignal,
  isDown = false,
): Promise<string | null> {
  await new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, latency);
    signal.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(new DOMException('Replaced', 'AbortError'));
    });
  });
  if (isDown) throw new Error('The server is down.');
  return TAKEN.has(String(name).toLowerCase())
    ? `"${String(name)}" is taken.`
    : null;
}
