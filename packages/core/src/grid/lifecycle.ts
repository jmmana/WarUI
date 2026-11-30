export type GridLifecyclePhase =
  'created' | 'attached' | 'ready' | 'detached' | 'disposing' | 'disposed';

export interface GridAttachment {
  render(signal: AbortSignal): void | PromiseLike<void>;
  measure(signal: AbortSignal): void | PromiseLike<void>;
  detach?(): void;
  restoreFocus?(): void;
}

export class GridLifecycleError extends Error {
  override name = 'GridLifecycleError';
}

type LifecycleEvent = Exclude<GridLifecyclePhase, 'created'>;

/** @internal */
export function createLifecycle(
  emit: (phase: LifecycleEvent) => void,
  disposed: () => Error,
) {
  let phase: GridLifecyclePhase = 'created';
  let attached:
    { attachment: GridAttachment; controller: AbortController } | undefined;
  const waiters = new Set<{
    resolve: () => void;
    reject: (reason: Error) => void;
  }>();
  const disposables = new Set<{ release: () => void }>();

  function transition(next: LifecycleEvent) {
    phase = next;
    emit(next);
  }
  function rejectReady(error: Error) {
    for (const waiter of waiters) waiter.reject(error);
    waiters.clear();
  }
  function detach() {
    if (!attached)
      throw new GridLifecycleError(`Cannot detach while ${phase}.`);
    const current = attached;
    attached = undefined;
    current.controller.abort();
    rejectReady(
      new GridLifecycleError(
        'The attachment was detached before becoming ready.',
      ),
    );
    try {
      current.attachment.detach?.();
    } finally {
      if (phase !== 'disposing' && phase !== 'disposed') transition('detached');
    }
  }

  return {
    phase: () => phase,
    async attach(this: void, attachment: GridAttachment): Promise<void> {
      if (phase !== 'created' && phase !== 'detached')
        throw new GridLifecycleError(`Cannot attach while ${phase}.`);
      const current = { attachment, controller: new AbortController() };
      const check = () => {
        if (attached !== current)
          throw new GridLifecycleError('The attachment was interrupted.');
      };
      attached = current;
      transition('attached');
      const signal = current.controller.signal;
      let rejectInterruption: ((error: Error) => void) | undefined;
      const interruption = new Promise<never>((_, reject) => {
        rejectInterruption = reject;
      });
      const abort = () =>
        rejectInterruption?.(
          new GridLifecycleError('The attachment was interrupted.'),
        );
      signal.addEventListener('abort', abort, { once: true });
      try {
        check();
        const render = async () => {
          await attachment.render(signal);
          check();
          await attachment.measure(signal);
          check();
        };
        await Promise.race([render(), interruption]);
        check();
        for (const waiter of waiters) waiter.resolve();
        waiters.clear();
        transition('ready');
      } catch (problem) {
        if (attached === current) detach();
        throw problem;
      } finally {
        signal.removeEventListener('abort', abort);
      }
    },
    detach,
    whenReady(this: void): Promise<void> {
      if (phase === 'ready') return Promise.resolve();
      if (phase === 'disposing' || phase === 'disposed')
        return Promise.reject(disposed());
      return new Promise((resolve, reject) => {
        waiters.add({ resolve, reject });
      });
    },
    onDispose(this: void, release: () => void): () => void {
      if (phase === 'disposing' || phase === 'disposed') throw disposed();
      const entry = { release };
      disposables.add(entry);
      return () => {
        disposables.delete(entry);
      };
    },
    dispose(cleanup: () => void): void {
      if (phase === 'disposing' || phase === 'disposed') return;
      const current = attached;
      attached = undefined;
      transition('disposing');
      current?.controller.abort();
      rejectReady(disposed());

      const errors: unknown[] = [];
      const attempt = (release: () => void) => {
        try {
          release();
        } catch (error) {
          errors.push(error);
        }
      };
      for (const entry of [...disposables].reverse()) {
        if (disposables.delete(entry)) attempt(entry.release);
      }
      if (current) {
        attempt(() => current.attachment.restoreFocus?.());
        attempt(() => current.attachment.detach?.());
      }
      transition('disposed');
      attempt(cleanup);
      if (errors.length)
        throw new AggregateError(
          errors,
          'One or more WarGrid resources failed to dispose.',
        );
    },
  };
}
