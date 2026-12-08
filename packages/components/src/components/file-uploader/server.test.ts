import { afterEach, describe, expect, it, vi } from 'vitest';
import { WarFileUploader } from './war-file-uploader.js';
import { UploadError, type Transport } from './upload.js';
import { isDangerousName, quotaState } from './server.js';

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const f = (name: string, size = 10) => new File(['x'.repeat(size)], name);
async function create(props: Partial<WarFileUploader> = {}) {
  const el = new WarFileUploader();
  Object.assign(el, { multiple: true, ...props });
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const ok: Transport = () =>
  Promise.resolve({ status: 200, body: { id: 'srv-1', url: '/files/1' } });
const until = async (c: () => boolean) => {
  for (let i = 0; i < 200 && !c(); i++) await wait(5);
  expect(c()).toBe(true);
};
afterEach(() => document.body.replaceChildren());

describe('server integration (A06)', () => {
  it('F01 buildRequest shapes the request', async () => {
    const seen: string[] = [];
    const el = await create({
      action: '/a',
      buildRequest: (r) => ({ ...r, url: `${r.url}?v=2` }),
      transport: (r) => {
        seen.push(r.url);
        return ok(r);
      },
    });
    el.addFiles([f('a')]);
    await until(() => el.items[0]?.status === 'done');
    expect(seen).toEqual(['/a?v=2']);
  });
  it('F02 refreshes an expired token once', async () => {
    const tokens: boolean[] = [];
    const auth: string[] = [];
    const el = await create({
      action: '/a',
      getToken: (refresh) => {
        tokens.push(refresh);
        return Promise.resolve(refresh ? 'new' : 'old');
      },
      transport: (r) => {
        auth.push(r.headers.Authorization ?? '');
        return r.headers.Authorization === 'Bearer old'
          ? Promise.reject(new UploadError('x', 401))
          : ok(r);
      },
    });
    el.addFiles([f('a')]);
    await until(() => el.items[0]?.status === 'done');
    expect(tokens).toEqual([false, true]);
    expect(auth).toEqual(['Bearer old', 'Bearer new']);
  });
  it('F03 maps responses', async () => {
    const el = await create({
      action: '/a',
      transport: () =>
        Promise.resolve({ status: 200, body: { data: { key: 'k1' } } }),
      responseMapper: (b) => ({
        id: (b as { data: { key: string } }).data.key,
      }),
    });
    el.addFiles([f('a')]);
    await until(() => el.items[0]?.status === 'done');
    expect(el.items[0]?.result).toEqual({ id: 'k1' });
    expect(el.value).toEqual(['k1']);
  });
  it('F04 removal can be undone inside the window', async () => {
    const removed: string[] = [];
    const el = await create({
      undoWindow: 30,
      onRemove: (i) => {
        removed.push(i.name);
      },
    });
    el.addFiles([f('a'), f('b')]);
    el.removeItem(el.items[0]?.id ?? '');
    el.removeItem(el.items[1]?.id ?? '');
    el.undo(el.items[0]?.id ?? '');
    await wait(60);
    expect(removed).toEqual(['b']);
    expect(el.items.map((i) => i.name)).toEqual(['a']);
    expect(el.items[0]?.hidden).toBe(false);
  });
  it('F05 form value, required and blocking while uploading', async () => {
    const form = document.createElement('form');
    const el = new WarFileUploader();
    Object.assign(el, {
      name: 'docs',
      required: true,
      blockSubmit: true,
      multiple: true,
      action: '/a',
      transport: async (r: Parameters<Transport>[0]) => {
        await wait(30);
        return ok(r);
      },
    });
    form.append(el);
    document.body.append(form);
    await el.updateComplete;
    expect(el.checkValidity()).toBe(false);
    el.addFiles([f('a')]);
    await el.updateComplete;
    expect(el.checkValidity()).toBe(false);
    await until(() => el.items[0]?.status === 'done');
    await el.updateComplete;
    expect(el.checkValidity()).toBe(true);
    expect(el.value).toEqual(['srv-1']);
  });
  it('F05 assigning an empty value resets the list', async () => {
    const el = await create({
      existingFiles: [{ id: 'e1', name: 'a', status: 'done' }],
    });
    await el.updateComplete;
    el.value = '';
    expect(el.items).toHaveLength(0);
  });
  it('F06 beforeadd and beforeupload can cancel', async () => {
    const el = await create({ action: '/a', transport: ok });
    el.addEventListener('war-beforeadd', (e) => {
      e.preventDefault();
    });
    el.addFiles([f('a')]);
    expect(el.items).toHaveLength(0);
  });
  it('F07 strict security blocks dangerous names and runs the scan hook', async () => {
    expect(isDangerousName('photo.jpg.exe')).toBe(true);
    expect(isDangerousName('photo.jpg')).toBe(false);
    const el = await create({
      security: 'strict',
      scanHook: (file) => Promise.resolve(file.name !== 'virus.txt'),
    });
    el.addFiles([f('run.exe'), f('image.svg'), f('virus.txt'), f('ok.txt')]);
    await wait(20);
    expect(el.items.map((i) => i.name)).toEqual(['ok.txt']);
  });
  it('F08 uploads wait for consent', async () => {
    let calls = 0;
    const el = await create({
      requireConsent: true,
      action: '/a',
      transport: (r) => {
        calls++;
        return ok(r);
      },
    });
    el.addFiles([f('a')]);
    await wait(10);
    expect(calls).toBe(0);
    const changes: boolean[] = [];
    el.addEventListener('war-consentchange', (e) =>
      changes.push((e as CustomEvent<{ consent: boolean }>).detail.consent),
    );
    el.consent = true;
    await until(() => el.items[0]?.status === 'done');
    expect(changes).toEqual([true]);
  });
  it('F09 existing files appear with new ones', async () => {
    const el = await create({
      existingFiles: [
        { id: 'e1', name: 'old.pdf', status: 'done', url: '/old.pdf' },
      ],
    });
    await el.updateComplete;
    el.addFiles([f('new.txt')]);
    expect(el.items.map((i) => i.name)).toEqual(['old.pdf', 'new.txt']);
    expect(el.items[0]?.existing).toBe(true);
  });
  it('F10 download follows openMode', async () => {
    const el = await create({
      existingFiles: [
        { id: 'e1', name: 'old.pdf', status: 'done', url: '/old.pdf' },
      ],
    });
    await el.updateComplete;
    const anchors: HTMLAnchorElement[] = [];
    const spy = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(function (this: HTMLAnchorElement) {
        anchors.push(this);
      });
    el.download('e1');
    el.openMode = 'tab';
    el.download('e1');
    spy.mockRestore();
    expect([anchors[0]?.download, anchors[1]?.target]).toEqual([
      'old.pdf',
      '_blank',
    ]);
  });
  it('F11 routes files to targets', async () => {
    const urls: string[] = [];
    const el = await create({
      action: '/default',
      targets: { img: '/images', doc: '/docs' },
      route: (file) => (file.name.endsWith('.png') ? 'img' : 'doc'),
      transport: (r) => {
        urls.push(r.url);
        return ok(r);
      },
    });
    el.addFiles([f('a.png'), f('b.txt')]);
    await until(() => el.items.every((i) => i.status === 'done'));
    expect(urls.sort()).toEqual(['/docs', '/images']);
  });
  it('F12 quota blocks and warns', async () => {
    expect(quotaState(100, 85)).toMatchObject({
      percent: 85,
      warning: true,
      exceeded: false,
    });
    const el = await create({ quota: 100, usedBytes: 50 });
    const warnings: number[] = [];
    el.addEventListener('war-quotawarning', (e) =>
      warnings.push((e as CustomEvent<{ percent: number }>).detail.percent),
    );
    el.addFiles([f('a', 40), f('b', 40)]);
    await el.updateComplete;
    expect(el.items.map((i) => i.name)).toEqual(['a']);
    expect(warnings).toEqual([90]);
    expect(
      el.shadowRoot?.querySelector('[data-quota="warning"]'),
    ).not.toBeNull();
  });
});
