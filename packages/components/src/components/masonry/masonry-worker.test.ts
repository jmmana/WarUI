import { afterEach, describe, expect, it } from 'vitest';
import './war-masonry.js';
import {
  pack,
  packerWorkerSource,
  type WarMasonryPackJob,
  type WarMasonryPackReply,
  type WarMasonryWorkerLike,
} from './masonry-model.js';

afterEach(() => document.body.replaceChildren());

type Listener = (event: never) => void;

/** A worker that answers in a later task, like a real one, running the real pack. */
class FakeWorker implements WarMasonryWorkerLike {
  jobs: WarMasonryPackJob[] = [];
  terminated = false;
  crash: 'none' | 'throw' | 'error-event' = 'none';
  private listeners = {
    message: new Set<Listener>(),
    error: new Set<Listener>(),
  };

  postMessage(job: WarMasonryPackJob): void {
    this.jobs.push(job);
    if (this.crash === 'throw') throw new Error('cannot clone');
    setTimeout(() => {
      if (this.crash === 'error-event') {
        for (const l of this.listeners.error) l({ message: 'boom' } as never);
        return;
      }
      const reply: WarMasonryPackReply = {
        id: job.id,
        result: pack(job.items, job.options),
      };
      for (const l of this.listeners.message) l({ data: reply } as never);
    }, 0);
  }
  addEventListener(type: 'message' | 'error', l: Listener): void {
    this.listeners[type].add(l);
  }
  removeEventListener(type: 'message' | 'error', l: Listener): void {
    this.listeners[type].delete(l);
  }
  terminate(): void {
    this.terminated = true;
  }
}

async function mount(worker: FakeWorker | null, useWorker = true) {
  const m = document.createElement('war-masonry');
  m.columns = 2;
  m.gap = 10;
  m.useWorker = useWorker;
  m.packerWorker = worker;
  for (const [i, h] of [100, 50, 50, 20].entries()) {
    const card = document.createElement('div');
    card.dataset.key = String(i);
    card.style.height = `${h}px`;
    Object.defineProperty(card, 'offsetHeight', { value: h });
    m.append(card);
  }
  document.body.append(m);
  await m.updateComplete;
  return m;
}

const settle = () => new Promise((done) => setTimeout(done, 20));

describe('MSNRY-A08-F14 worker-assisted packing', () => {
  it('packs in the worker and applies the positions on the main thread', async () => {
    const worker = new FakeWorker();
    const m = await mount(worker);
    m.layout();
    expect(worker.jobs.length).toBeGreaterThan(0);
    expect(m.getItemGeometry('3')).toBeUndefined(); // nothing applied yet
    await settle();
    const job = worker.jobs.at(-1)!;
    expect(job.items.map((i) => i.size)).toEqual([100, 50, 50, 20]);
    const expected = pack(job.items, job.options);
    expect(m.getColumnHeights()).toEqual(expected.lengths.map((l) => l - 10));
    expect(m.getItemGeometry('2')?.y).toBe(expected.placements[2]!.offset);
    expect(m.getItemGeometry('3')?.y).toBe(110);
  });

  it('does not send the same job twice while it is in flight', async () => {
    const worker = new FakeWorker();
    const m = await mount(worker);
    m.layout();
    const sent = worker.jobs.length;
    m.layout();
    m.layout();
    expect(worker.jobs.length).toBe(sent);
    await settle();
  });

  it('falls back to the main thread when workers are unavailable', async () => {
    // No packerWorker and no global Worker (the test environment has none).
    expect((globalThis as { Worker?: unknown }).Worker).toBeUndefined();
    const m = await mount(null);
    m.layout();
    expect(m.getItemGeometry('3')?.y).toBe(110);
  });

  it('falls back and reports when the worker crashes', async () => {
    const worker = new FakeWorker();
    worker.crash = 'error-event';
    const m = await mount(worker);
    const errors: string[] = [];
    m.addEventListener('war-error', (e) =>
      errors.push((e as unknown as CustomEvent<{ message: string }>).detail.message),
    );
    m.layout();
    await settle();
    expect(errors[0]).toContain('boom');
    expect(m.useWorker).toBe(false);
    expect(m.getItemGeometry('3')?.y).toBe(110);
  });

  it('falls back at once when the job cannot be posted', async () => {
    const worker = new FakeWorker();
    worker.crash = 'throw';
    const m = await mount(worker);
    m.layout();
    expect(m.useWorker).toBe(false);
    expect(m.getItemGeometry('3')?.y).toBe(110);
  });

  it('plain packing is untouched when the worker is off', async () => {
    const worker = new FakeWorker();
    const m = await mount(worker, false);
    m.layout();
    expect(worker.jobs).toEqual([]);
    expect(m.getItemGeometry('3')?.y).toBe(110);
  });

  it('the generated worker script runs the same pack function', () => {
    const replies: WarMasonryPackReply[] = [];
    const self = {
      onmessage: null as null | ((e: { data: WarMasonryPackJob }) => void),
      postMessage: (r: WarMasonryPackReply) => replies.push(r),
    };
    // eslint-disable-next-line @typescript-eslint/no-implied-eval, @typescript-eslint/no-unsafe-call -- test only: runs the generated worker source in place of a real Worker
    new Function('self', packerWorkerSource())(self);
    const items = [100, 50, 50, 20].map((size) => ({ size, span: 1 }));
    const options = {
      tracks: 2,
      gap: 10,
      preserveOrder: false,
      tolerance: 0,
      seed: 3,
    };
    self.onmessage!({ data: { id: 7, items, options } });
    expect(replies).toEqual([{ id: 7, result: pack(items, options) }]);
    self.onmessage!({ data: { id: 8, items: null as never, options } });
    expect(replies[1]?.error).toBeTruthy();
  });

  it('terminates only the worker it created itself', async () => {
    const own = new FakeWorker();
    const m = await mount(own);
    m.remove();
    expect(own.terminated).toBe(false); // supplied by the host
  });
});
