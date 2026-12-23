/** Transform, file import, attachment processing and mentions arrive on demand: late, failed and cancelled downloads. */
import { afterEach, expect, it, vi } from 'vitest';
import * as attachmentsModule from './features/attachments.js';
import * as mentionsModule from './features/mentions.js';
import * as importModule from './features/import-file.js';
import * as transformModule from './features/transform.js';
import { WarTextArea } from './war-text-area.js';

/** The feature table, loosely typed so a test can swap one download. */
const features = WarTextArea.features as unknown as Record<string, { load: () => Promise<object> }>;
const originals = { ...features };

/** A fresh, not yet loaded feature whose download the test settles. */
function stubLoad(name: 'transform' | 'importFile' | 'attachments' | 'mentions', module: object) {
  let release!: () => void;
  const code = new Promise<object>((done) => (release = () => done(module)));
  features[name] = { ...originals[name], load: () => code };
  return release;
}

const failLoad = (name: 'transform' | 'importFile' | 'attachments' | 'mentions') => {
  features[name] = { ...originals[name], load: () => Promise.reject(new Error('offline')) };
};

async function mount(props: Partial<WarTextArea>): Promise<WarTextArea> {
  const element = Object.assign(new WarTextArea(), props);
  document.body.append(element);
  await new Promise((done) => setTimeout(done));
  return element;
}

afterEach(() => {
  document.body.replaceChildren();
  Object.assign(features, originals);
});

it('runs a transform asked for before its code arrived', async () => {
  const release = stubLoad('transform', transformModule);
  const transform = vi.fn(() => 'done');
  const element = await mount({ transform, value: 'text' });
  const run = element.runTransform();
  expect(transform).not.toHaveBeenCalled();
  release();
  await expect(run).resolves.toBe(true);
  await element.updateComplete;
  expect(element.shadowRoot!.querySelector('[part="transform-preview"]')).not.toBeNull();
  expect(element.applyTransformPreview()).toBe(true);
  expect(element.value).toBe('done');
});

it('drops a transform discarded while its code was on the way', async () => {
  const release = stubLoad('transform', transformModule);
  const transform = vi.fn(() => 'done');
  const element = await mount({ transform, value: 'text' });
  const run = element.runTransform();
  element.discardTransformPreview();
  release();
  await expect(run).resolves.toBe(false);
  expect(transform).not.toHaveBeenCalled();
});

it('resolves false, with no preview, when the transform code cannot be fetched', async () => {
  failLoad('transform');
  const transform = vi.fn(() => 'done');
  const element = await mount({ transform, value: 'text' });
  await expect(element.runTransform()).resolves.toBe(false);
  expect(element.applyTransformPreview()).toBe(false);
  expect(element.value).toBe('text');
});

it('imports a file asked for before the import code arrived', async () => {
  const release = stubLoad('importFile', importModule);
  const element = await mount({ value: 'old' });
  const run = element.importFile(new File(['new'], 'note.txt'));
  release();
  await expect(run).resolves.toMatchObject({ ok: true, text: 'new' });
  expect(element.value).toBe('new');
});

it('reports the import error and keeps the value when the code cannot be fetched', async () => {
  failLoad('importFile');
  const element = await mount({ value: 'old' });
  await expect(element.importFile(new File(['new'], 'note.txt'))).resolves.toMatchObject({ ok: false });
  expect(element.value).toBe('old');
});

/** Calls the upload through `addAttachments` and returns the stored item's status. */
const status = (element: WarTextArea) => element.attachments[0]?.status;

it('uploads an attachment added before the upload code arrived', async () => {
  const release = stubLoad('attachments', attachmentsModule);
  const uploadHandler = vi.fn(() => Promise.resolve({}));
  const element = await mount({ uploadHandler });
  element.addAttachments([{ name: 'a.txt', size: 1 }]);
  expect(uploadHandler).not.toHaveBeenCalled();
  release();
  await vi.waitFor(() => expect(status(element)).toBe('uploaded'));
});

it('marks the attachment as failed, not pending, when the upload code cannot be fetched', async () => {
  failLoad('attachments');
  const uploadHandler = vi.fn(() => Promise.resolve({}));
  const element = await mount({ uploadHandler });
  const failed = vi.fn();
  const changed = vi.fn();
  element.addEventListener('war-text-area-attachment-error', (event) => { failed((event as CustomEvent<object>).detail); });
  element.addEventListener('war-text-area-attachments-change', changed);
  element.addAttachments([{ name: 'a.txt', size: 1 }]);
  await vi.waitFor(() => expect(status(element)).toBe('error'));
  expect(uploadHandler).not.toHaveBeenCalled();
  expect(failed).toHaveBeenCalledWith(expect.objectContaining({ reason: 'upload-failed', fileName: 'a.txt', size: 1 }));
  // One change for the added item, one for its failure.
  expect(changed).toHaveBeenCalledTimes(2);
});

it('keeps typing when the mentions code cannot be fetched', async () => {
  failLoad('mentions');
  const element = await mount({ mentions: [{ id: '1', label: 'Ada' }] });
  const field = element.shadowRoot!.querySelector('textarea')!;
  field.value = '@a';
  field.dispatchEvent(new Event('input', { bubbles: true }));
  await new Promise((done) => setTimeout(done));
  expect(element.value).toBe('@a');
  expect(element.shadowRoot!.querySelector('[part="mention-list"]')).toBeNull();
});

/** Types `value` in the field, with the caret at the end. */
function type(element: WarTextArea, value: string): void {
  const field = element.shadowRoot!.querySelector('textarea')!;
  field.value = value;
  field.setSelectionRange(value.length, value.length);
  field.dispatchEvent(new Event('input', { bubbles: true }));
}

it('asks once, for the final query, about keys typed while the mentions code loads', async () => {
  const release = stubLoad('mentions', mentionsModule);
  const element = await mount({ mentions: [{ id: '1', label: 'Ada' }] });
  const queries = vi.fn();
  element.addEventListener('war-text-area-mention-query', (event) => { queries((event as CustomEvent<{ query: string }>).detail.query); });
  type(element, '@a');
  type(element, '@ad');
  release();
  await new Promise((done) => setTimeout(done));
  expect(queries.mock.calls).toEqual([['ad']]);
});

it('ignores keys typed before the mentions code arrives when the field turned read-only', async () => {
  const release = stubLoad('mentions', mentionsModule);
  const element = await mount({ mentions: [{ id: '1', label: 'Ada' }] });
  const queries = vi.fn();
  element.addEventListener('war-text-area-mention-query', queries);
  type(element, '@a');
  element.readOnly = true;
  release();
  await new Promise((done) => setTimeout(done));
  expect(queries).not.toHaveBeenCalled();
});
