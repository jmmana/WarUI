export interface WarGridAiScriptPolicy {
  readonly enabled: boolean;
  readonly allowedOrigins: readonly string[];
  readonly timeout: number;
}

/** Whether a script may fetch a URL under the policy. */
export function isScriptUrlAllowed(
  url: string,
  policy: WarGridAiScriptPolicy,
): boolean {
  try {
    return policy.allowedOrigins.includes(new URL(url).origin);
  } catch {
    return false;
  }
}

/** Runs a script function only if approved, with a timeout and a frozen, DOM-free context. */
export async function runAiScript<T>(
  script: (ctx: { fetch: (url: string) => Promise<unknown> }) => Promise<T>,
  policy: WarGridAiScriptPolicy,
  approved: boolean,
  fetcher: (url: string) => Promise<unknown>,
): Promise<{ ok: true; value: T } | { ok: false; error: string }> {
  if (!policy.enabled) return { ok: false, error: 'scripts disabled' };
  if (!approved) return { ok: false, error: 'not approved' };
  const ctx = Object.freeze({
    fetch: (url: string) =>
      isScriptUrlAllowed(url, policy)
        ? fetcher(url)
        : Promise.reject(new Error('origin not allowed')),
  });
  let timer: ReturnType<typeof setTimeout> | undefined;
  const limit = new Promise<never>((_, rej) => {
    timer = setTimeout(() => rej(new Error('timeout')), policy.timeout);
  });
  try {
    return { ok: true, value: await Promise.race([script(ctx), limit]) };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  } finally {
    clearTimeout(timer);
  }
}
