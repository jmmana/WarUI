/** A Worker stand-in that answers the render protocol. */
export class FakeWorker {
  static instances: FakeWorker[] = [];
  static behaviour: {
    mode: 'ok' | 'script-error' | 'throw' | 'hang';
    throwName?: string;
  } = { mode: 'ok' };
  readonly url: string;
  readonly messages: Record<string, unknown>[] = [];
  readonly transfers: unknown[][] = [];
  terminated = false;
  #listeners = new Map<string, ((event: unknown) => void)[]>();

  constructor(url: string) {
    if (FakeWorker.behaviour.mode === 'throw')
      throw Object.assign(new Error('blocked'), {
        name: FakeWorker.behaviour.throwName ?? 'SecurityError',
      });
    this.url = url;
    FakeWorker.instances.push(this);
    queueMicrotask(() => {
      if (FakeWorker.behaviour.mode === 'script-error') this.#emit('error', {});
      else this.#emit('message', { data: { type: 'ready' } });
    });
  }

  static reset(): void {
    FakeWorker.instances = [];
    FakeWorker.behaviour = { mode: 'ok' };
  }

  addEventListener(type: string, fn: (event: unknown) => void): void {
    this.#listeners.set(type, [...(this.#listeners.get(type) ?? []), fn]);
  }
  removeEventListener(): void {
    /* not needed */
  }
  #emit(type: string, event: unknown): void {
    for (const fn of this.#listeners.get(type) ?? []) fn(event);
  }
  crash(): void {
    this.#emit('error', {});
  }
  postMessage(
    message: Record<string, unknown>,
    transfer: unknown[] = [],
  ): void {
    this.messages.push(message);
    this.transfers.push(transfer);
    if (FakeWorker.behaviour.mode === 'hang') return;
    if (message['type'] === 'parse')
      queueMicrotask(() =>
        this.#emit('message', {
          data: {
            type: 'parsed',
            id: message['id'],
            data: { page: message['page'] },
          },
        }),
      );
    if (message['type'] === 'render')
      queueMicrotask(() =>
        this.#emit('message', { data: { type: 'done', id: message['id'] } }),
      );
  }
  terminate(): void {
    this.terminated = true;
  }
}
