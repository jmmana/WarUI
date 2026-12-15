export type AnnounceLevel = 'off' | 'minimal' | 'brief' | 'verbose';

/** Whether a message of `needed` level should be spoken at the configured level. */
export function shouldAnnounce(
  level: string | null | undefined,
  needed: 'minimal' | 'verbose' = 'minimal',
): boolean {
  if (!level || level === 'off') return false;
  if (needed === 'verbose') return level === 'verbose';
  return true;
}

/** Groups messages sent within `delay` ms into one call of `send`. */
export function createAnnouncer(send: (message: string) => void, delay = 150) {
  let queue: string[] = [];
  let timer: ReturnType<typeof setTimeout> | undefined;
  const flush = () => {
    if (timer !== undefined) clearTimeout(timer);
    timer = undefined;
    if (queue.length) send(queue.join('. '));
    queue = [];
  };
  return {
    push(message: string) {
      if (!message) return;
      queue.push(message);
      timer ??= setTimeout(flush, delay);
    },
    flush,
    cancel() {
      if (timer !== undefined) clearTimeout(timer);
      timer = undefined;
      queue = [];
    },
  };
}
