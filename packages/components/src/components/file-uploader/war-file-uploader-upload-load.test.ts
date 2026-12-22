import { afterEach, describe, expect, it, vi } from 'vitest';
import { WarFileUploader } from './war-file-uploader.js';

const original = { ...WarFileUploader.features };

/** Gives the upload feature a fresh entry with a controlled load. */
function stubLoad(load: () => Promise<object>) {
  WarFileUploader.features.upload = { ...original.upload, load } as never;
}

/** A load that stays pending until `arrive` is called. */
function holdLoad() {
  let release!: (module: object) => void;
  stubLoad(() => new Promise((done) => (release = done)));
  return async () => release(await original.upload.load());
}

const offline = () => Promise.reject(new Error('offline'));
const settle = () => new Promise((done) => setTimeout(done, 10));
const file = (name: string) => new File(['a'], name);
const send = () => vi.fn(() => Promise.resolve({ status: 200 }));

/** An uploader that gets its transport and its files in the same tick. */
async function start(files: File[], extra: object = {}) {
  const element = Object.assign(new WarFileUploader(), { multiple: true });
  document.body.append(element);
  await element.updateComplete;
  const transport = send();
  const started = vi.fn();
  const failed = vi.fn();
  element.addEventListener('war-beforeupload', started);
  element.addEventListener('war-file-failed', failed);
  Object.assign(element, { action: '/u', transport, ...extra });
  element.addFiles(files);
  const statuses = () => element.items.map((item) => item.status);
  return { element, transport, started, failed, statuses };
}

afterEach(() => {
  WarFileUploader.features.upload = original.upload;
  document.body.replaceChildren();
});

describe('war-file-uploader while the sending code loads', () => {
  it('uploads once when started in the same tick that sets action', async () => {
    stubLoad(() => original.upload.load());
    const run = await start([file('a.txt')]);
    await vi.waitFor(() => expect(run.statuses()).toEqual(['done']));
    await settle();
    expect(run.started).toHaveBeenCalledOnce();
    expect(run.transport).toHaveBeenCalledOnce();
  });

  it('fails the row, starts the next one and uploads it on retry', async () => {
    let attempts = 0;
    stubLoad(() => (++attempts < 3 ? offline() : original.upload.load()));
    const run = await start([file('a.txt'), file('b.txt')], { concurrency: 1 });
    await vi.waitFor(() => expect(run.statuses()[0]).toBe('error'));
    await vi.waitFor(() => expect(run.statuses()[1]).not.toBe('pending'));
    await vi.waitFor(() => expect(run.statuses()).not.toContain('uploading'));
    expect(run.element.items[0]?.error).toBe('Network error');
    expect(run.failed).toHaveBeenCalled();
    run.element.retry(run.element.items[0]!.id);
    await vi.waitFor(() => expect(run.statuses()[0]).toBe('done'));
    expect(run.transport).toHaveBeenCalled();
  });

  it.each([
    ['pause', 'paused'],
    ['cancel', 'error'],
  ] as const)('honours %s asked while the code loads', async (action, status) => {
    const arrive = holdLoad();
    const run = await start([file('a.txt')]);
    await settle();
    run.element[action](run.element.items[0]!.id);
    await arrive();
    await vi.waitFor(() => expect(run.statuses()).toEqual([status]));
    expect(run.transport).not.toHaveBeenCalled();
  });

  it.each([
    ['pause', 'paused', undefined],
    ['cancel', 'error', 'Cancelled'],
  ] as const)('honours %s when the load then fails', async (action, status, error) => {
    let reject!: (reason: Error) => void;
    stubLoad(() => new Promise((_, fail) => (reject = fail)));
    const run = await start([file('a.txt')]);
    await settle();
    run.element[action](run.element.items[0]!.id);
    reject(new Error('offline'));
    await vi.waitFor(() => expect(run.statuses()).toEqual([status]));
    expect(run.element.items[0]?.error).toBe(error);
  });
});
