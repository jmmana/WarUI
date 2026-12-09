import { afterEach, describe, expect, it } from 'vitest';
import { WarFileUploader } from './war-file-uploader.js';
import { fingerprint, sniffType, uniqueName } from './logic.js';

async function create(props: Partial<WarFileUploader> = {}) {
  const el = new WarFileUploader();
  Object.assign(el, { multiple: true, ...props });
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const f = (name: string, body: BlobPart = 'x', type = 'text/plain') =>
  new File([body], name, { type });
const settle = async (el: WarFileUploader) => {
  await new Promise((r) => setTimeout(r, 20));
  await el.updateComplete;
};
const reasons = (el: WarFileUploader) => {
  const out: string[] = [];
  el.addEventListener('war-files-reject', (e) => {
    out.push(
      ...(
        e as CustomEvent<{ rejected: { reason: string }[] }>
      ).detail.rejected.map((r) => r.reason),
    );
  });
  return out;
};

afterEach(() => document.body.replaceChildren());

describe('selection (A01)', () => {
  it('F03 page drop accepts file drags anywhere and shows an overlay', async () => {
    const el = await create({ pageDrop: true });
    const over = new Event('dragover', { cancelable: true });
    Object.defineProperty(over, 'dataTransfer', {
      value: { types: ['Files'] },
    });
    document.dispatchEvent(over);
    await el.updateComplete;
    expect(over.defaultPrevented).toBe(true);
    expect(el.shadowRoot?.querySelector('.overlay')).not.toBeNull();
    const drop = new Event('drop', { cancelable: true });
    Object.defineProperty(drop, 'dataTransfer', {
      value: { types: ['Files'], files: [f('a.txt')] },
    });
    document.dispatchEvent(drop);
    await el.updateComplete;
    expect(el.items).toHaveLength(1);
    expect(el.shadowRoot?.querySelector('.overlay')).toBeNull();
  });
  it('F03 ignores non-file drags', async () => {
    await create({ pageDrop: true });
    const over = new Event('dragover', { cancelable: true });
    Object.defineProperty(over, 'dataTransfer', {
      value: { types: ['text/plain'] },
    });
    document.dispatchEvent(over);
    expect(over.defaultPrevented).toBe(false);
  });
  it('F04 pasted images get a name', async () => {
    const el = await create({ pasteFiles: true });
    const paste = new Event('paste', { cancelable: true });
    Object.defineProperty(paste, 'clipboardData', {
      value: { files: [f('image.png', 'x', 'image/png')] },
    });
    el.dispatchEvent(paste);
    expect(el.items[0]?.name).toMatch(/^pasted-\d+-1\.png$/);
  });
  it('F05 folder mode skips ignored names and keeps paths', async () => {
    const el = await create({
      directory: true,
      ignorePatterns: ['.DS_Store', '*.tmp'],
    });
    const a = f('a.txt');
    Object.defineProperty(a, 'webkitRelativePath', { value: 'dir/a.txt' });
    el.addFiles([a, f('.DS_Store'), f('x.tmp')]);
    await el.updateComplete;
    expect(el.items.map((i) => i.path)).toEqual(['dir/a.txt']);
    expect(
      el.shadowRoot?.querySelector('input')?.hasAttribute('webkitdirectory'),
    ).toBe(true);
  });
  it('F06 capture reaches the input', async () => {
    const el = await create({ capture: 'environment', accept: 'image/*' });
    expect(el.shadowRoot?.querySelector('input')?.getAttribute('capture')).toBe(
      'environment',
    );
  });
  it('F09 replace swaps the file in place', async () => {
    const el = await create();
    el.addFiles([f('a.txt'), f('b.txt')]);
    const id = el.items[0]?.id ?? '';
    el.replace(id, f('c.txt'));
    expect(el.items.map((i) => i.name)).toEqual(['c.txt', 'b.txt']);
  });
  it('F11 duplicates: skip and rename', async () => {
    const skip = await create({ duplicates: 'skip' });
    const log = reasons(skip);
    const a = f('a.txt');
    skip.addFiles([a]);
    skip.addFiles([a]);
    expect(skip.items).toHaveLength(1);
    expect(log).toEqual(['duplicate']);
    const ren = await create({ duplicates: 'rename' });
    ren.addFiles([a]);
    ren.addFiles([a]);
    expect(ren.items.map((i) => i.name)).toEqual(['a.txt', 'a (1).txt']);
    expect(fingerprint(a)).toContain('a.txt');
    expect(uniqueName('a.txt', new Set(['a.txt', 'a (1).txt']))).toBe(
      'a (2).txt',
    );
  });
  it('F12 initialFiles appear as if added', async () => {
    const el = await create({ initialFiles: [f('seed.txt')] });
    expect(el.items.map((i) => i.name)).toEqual(['seed.txt']);
  });
});

describe('validation (A02)', () => {
  it('F02 rejects a renamed file by content', async () => {
    const el = await create({ sniffType: true });
    const log = reasons(el);
    el.addFiles([
      f('fake.png', '%PDF-1.4', 'image/png'),
      f('ok.png', new Uint8Array([0x89, 0x50, 0x4e, 0x47]), 'image/png'),
    ]);
    expect(el.items[0]?.status).toBe('checking');
    await settle(el);
    expect(el.items.map((i) => i.name)).toEqual(['ok.png']);
    expect(log).toEqual(['mismatch']);
    expect(await sniffType(new Blob(['%PDF']))).toBe('application/pdf');
  });
  it('F03 max size, by type', async () => {
    const el = await create({ maxSize: 5, maxSizeByType: { 'image/*': 2 } });
    const log = reasons(el);
    el.addFiles([
      f('a.txt', '123456'),
      f('b.txt', '12345'),
      f('c.png', '123', 'image/png'),
    ]);
    expect(el.items.map((i) => i.name)).toEqual(['b.txt']);
    expect(log).toEqual(['size', 'size']);
  });
  it('F04 minimum size and empty files', async () => {
    const el = await create({ minSize: 3, allowEmpty: false });
    const log = reasons(el);
    el.addFiles([f('e.txt', ''), f('s.txt', 'x'), f('ok.txt', 'xyz')]);
    expect(el.items.map((i) => i.name)).toEqual(['ok.txt']);
    expect(log).toEqual(['empty', 'size']);
  });
  it('F05 count and total limits', async () => {
    const el = await create({ maxFiles: 2, maxTotalSize: 4 });
    const log = reasons(el);
    el.addFiles([f('a', '12'), f('b', '12'), f('c', '1')]);
    expect(el.items).toHaveLength(2);
    expect(log).toEqual(['count']);
    const big = await create({ maxTotalSize: 3 });
    const l2 = reasons(big);
    big.addFiles([f('a', '12'), f('b', '12')]);
    expect(l2).toEqual(['total']);
  });
  it('F06 image dimension rules', async () => {
    const el = await create({ imageRules: { minWidth: 10 } });
    const log = reasons(el);
    const png = await new OffscreenCanvas(4, 4).convertToBlob({
      type: 'image/png',
    });
    el.addFiles([new File([png], 'tiny.png', { type: 'image/png' })]);
    await settle(el);
    expect(el.items).toHaveLength(0);
    expect(log).toEqual(['image']);
  });
  it('F08 document checks', async () => {
    const el = await create({
      documentRules: { maxPages: 1, blockProtected: true },
    });
    const log = reasons(el);
    const pdf = (body: string) => f('d.pdf', body, 'application/pdf');
    el.addFiles([
      pdf('/Type /Page /Type /Page'),
      pdf('/Encrypt'),
      pdf('/Type /Pages /Type /Page'),
    ]);
    await settle(el);
    expect(el.items).toHaveLength(1);
    expect(log).toEqual(['document', 'document']);
  });
  it('F09 name pattern and sanitising', async () => {
    const el = await create({ namePattern: '^[a-z]+\\.txt$' });
    const log = reasons(el);
    el.addFiles([f('ok.txt'), f('BAD.txt')]);
    expect(el.items).toHaveLength(1);
    expect(log).toEqual(['name']);
    const clean = await create({ sanitizeNames: true });
    clean.addFiles([f('a:b?.txt')]);
    expect(clean.items[0]?.name).toBe('a_b_.txt');
  });
  it('F10 async validators show a checking state then pass or fail', async () => {
    const el = await create({
      validators: [
        async (file) => {
          await new Promise((r) => setTimeout(r, 5));
          return file.name === 'no.txt' ? 'No.' : undefined;
        },
      ],
    });
    const log = reasons(el);
    el.addFiles([f('yes.txt'), f('no.txt')]);
    expect(el.items.map((i) => i.status)).toEqual(['checking', 'checking']);
    await settle(el);
    expect(el.items.map((i) => [i.name, i.status])).toEqual([
      ['yes.txt', 'pending'],
    ]);
    expect(log).toEqual(['custom']);
  });
  it('F12 large files ask for confirmation', async () => {
    const el = await create({
      warnSize: 2,
      confirm: (_m, file) => file.name === 'yes.txt',
    });
    el.addFiles([f('yes.txt', '123'), f('no.txt', '123')]);
    await settle(el);
    expect(el.items.map((i) => i.name)).toEqual(['yes.txt']);
  });
});
