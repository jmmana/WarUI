import { afterEach, describe, expect, it } from 'vitest';
import { WarFileUploader } from './war-file-uploader.js';
import {
  UploadError,
  backoffDelay,
  checksum,
  planChunks,
  type Transport,
  type UploadRequest,
} from './upload.js';

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const f = (name: string, size = 10) => new File(['x'.repeat(size)], name);
async function create(props: Partial<WarFileUploader>) {
  const el = new WarFileUploader();
  Object.assign(el, { multiple: true, action: '/up', ...props });
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const until = async (cond: () => boolean) => {
  for (let i = 0; i < 200 && !cond(); i += 1) await wait(5);
  expect(cond()).toBe(true);
};
const ok: Transport = async (r) => {
  await wait(0);
  r.onProgress(r.body.size);
  return { status: 200, body: { stored: r.name } };
};
afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
});

describe('upload (A03)', () => {
  it('helpers: chunks, backoff, checksum', async () => {
    expect(planChunks(10, 4).map((c) => [c.offset, c.end])).toEqual([
      [0, 4],
      [4, 8],
      [8, 10],
    ]);
    expect(planChunks(3, 0)).toHaveLength(1);
    expect([0, 1, 2].map((a) => backoffDelay(a, 100))).toEqual([100, 200, 400]);
    expect(await checksum(new Blob(['abc']), 'sha-256')).toMatch(/^ba7816bf/);
  });
  it('F01 posts the file with method, headers and fields', async () => {
    const seen: UploadRequest[] = [];
    const el = await create({
      method: 'PUT',
      headers: { 'X-A': '1' },
      fields: { k: 'v' },
      transport: async (r) => {
        await wait(0);
        seen.push(r);
        return { status: 200 };
      },
    });
    el.addFiles([f('a.txt')]);
    await until(() => el.items[0]?.status === 'done');
    expect(seen[0]).toMatchObject({
      url: '/up',
      method: 'PUT',
      headers: { 'X-A': '1' },
      fields: { k: 'v' },
      name: 'a.txt',
    });
  });
  it('F02 chunked upload follows the parts', async () => {
    const parts: number[] = [];
    const el = await create({
      chunked: true,
      chunkSize: 4,
      transport: async (r) => {
        await wait(0);
        parts.push(r.chunk?.index ?? -1);
        return { status: 200 };
      },
    });
    const events: number[] = [];
    el.addEventListener('war-chunk-uploaded', (e) =>
      events.push((e as CustomEvent<{ index: number }>).detail.index),
    );
    el.addFiles([f('a.bin', 10)]);
    await until(() => el.items[0]?.status === 'done');
    expect(parts).toEqual([0, 1, 2]);
    expect(events).toEqual([0, 1, 2]);
  });
  it('F03 resumes from the last part after a failure', async () => {
    let fail = true;
    const starts: number[] = [];
    const t: Transport = async (r) => {
      await wait(0);
      starts.push(r.chunk?.offset ?? 0);
      if (fail && r.chunk?.index === 1) throw new UploadError('x', 400);
      return { status: 200 };
    };
    const el = await create({
      chunked: true,
      chunkSize: 4,
      resumable: true,
      resumeKey: 'k',
      transport: t,
    });
    el.addFiles([f('a.bin', 10)]);
    await until(() => el.items[0]?.status === 'error');
    expect(localStorage.length).toBe(1);
    fail = false;
    starts.length = 0;
    el.retry(el.items[0]?.id ?? '');
    await until(() => el.items[0]?.status === 'done');
    expect(starts).toEqual([4, 8]);
  });
  it('F04 retries with backoff then succeeds or stops', async () => {
    let calls = 0;
    const el = await create({
      retries: 2,
      backoff: 1,
      transport: async () => {
        await wait(0);
        calls += 1;
        if (calls < 3) throw new UploadError('x', 503);
        return { status: 200 };
      },
    });
    el.addFiles([f('a')]);
    await until(() => el.items[0]?.status === 'done');
    expect(calls).toBe(3);
    const bad = await create({
      retries: 1,
      backoff: 1,
      transport: async () => {
        await wait(0);
        throw new UploadError('x', 400);
      },
    });
    bad.addFiles([f('b')]);
    await until(() => bad.items[0]?.status === 'error');
  });
  it('F05 respects concurrency and priority', async () => {
    let active = 0,
      peak = 0;
    const order: string[] = [];
    const el = await create({
      concurrency: 2,
      transport: async (r) => {
        order.push(r.name);
        active += 1;
        peak = Math.max(peak, active);
        await wait(15);
        active -= 1;
        return { status: 200 };
      },
    });
    el.addFiles([f('a'), f('b'), f('c'), f('d')]);
    await until(() => el.items.every((i) => i.status === 'done'));
    expect(peak).toBe(2);
    const p = await create({
      concurrency: 1,
      autoUpload: false,
      transport: ok,
    });
    p.addFiles([f('low'), f('high')]);
    p.updateItem(p.items[1]?.id ?? '', { priority: 5 });
    const seq: string[] = [];
    p.addEventListener('war-file-uploaded', (e) =>
      seq.push(
        p.items.find(
          (i) => i.id === (e as CustomEvent<{ id: string }>).detail.id,
        )?.name ?? '',
      ),
    );
    p.autoUpload = true;
    p.start();
    await until(() => seq.length >= 1);
    expect(seq[0]).toBe('high');
  });
  it('F06 uploads to the signed address', async () => {
    const seen: string[] = [];
    const el = await create({
      action: '',
      signer: (file) =>
        Promise.resolve({
          url: `https://s3.test/${file.name}`,
          method: 'PUT',
        }),
      transport: async (r) => {
        await wait(0);
        await wait(0);
        seen.push(`${r.method} ${r.url}`);
        return { status: 200 };
      },
    });
    el.addFiles([f('a.txt')]);
    await until(() => el.items[0]?.status === 'done');
    expect(seen).toEqual(['PUT https://s3.test/a.txt']);
  });
  it('F07 pause, resume and cancel', async () => {
    const slow: Transport = (r) =>
      new Promise((res, rej) => {
        r.signal.addEventListener('abort', () => {
          rej(new UploadError('a', -1));
        });
        setTimeout(() => {
          res({ status: 200 });
        }, 60);
      });
    const el = await create({ transport: slow });
    el.addFiles([f('a'), f('b')]);
    await wait(5);
    el.pause(el.items[0]?.id ?? '');
    await until(() => el.items[0]?.status === 'paused');
    el.resume(el.items[0]?.id ?? '');
    el.cancel(el.items[1]?.id ?? '');
    await until(() => el.items[1]?.status === 'error');
    expect(el.items[1]?.error).toBe('Cancelled');
    await until(() => el.items[0]?.status === 'done');
  });
  it('F08 waits offline and continues online', async () => {
    const el = await create({
      networkAware: true,
      offline: true,
      transport: ok,
    });
    el.addFiles([f('a')]);
    await wait(20);
    expect(el.items[0]?.status).toBe('pending');
    el.offline = false;
    await until(() => el.items[0]?.status === 'done');
  });
  it('F09 throttles to maxSpeed', async () => {
    const el = await create({
      chunked: true,
      chunkSize: 10,
      maxSpeed: 200,
      transport: ok,
    });
    const began = Date.now();
    el.addFiles([f('a', 20)]);
    await until(() => el.items[0]?.status === 'done');
    expect(Date.now() - began).toBeGreaterThanOrEqual(80);
  });
  it('F11 sends a checksum', async () => {
    let sent: Record<string, string> = {};
    const el = await create({
      checksum: 'sha-256',
      transport: async (r) => {
        await wait(0);
        sent = r.fields;
        return { status: 200 };
      },
    });
    el.addFiles([new File(['abc'], 'a.txt')]);
    await until(() => el.items[0]?.status === 'done');
    expect(sent.checksum).toMatch(/^ba7816bf/);
    expect(el.items[0]?.checksum).toBe(sent.checksum);
  });
  it('F12 timeout aborts and stalls abort', async () => {
    const hang: Transport = (r) =>
      new Promise((_, rej) => {
        r.signal.addEventListener('abort', () => {
          rej(new UploadError('a', -1));
        });
      });
    const el = await create({ timeout: 20, transport: hang });
    el.addFiles([f('a')]);
    await until(() => el.items[0]?.status === 'error');
    expect(el.items[0]?.error).toBe('Timed out');
    const st = await create({ stallTimeout: 20, transport: hang });
    st.addFiles([f('a')]);
    await until(() => st.items[0]?.status === 'error');
  });
});
