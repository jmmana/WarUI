/** Paste, page drop and the dialog actions load with their attributes or first use. */
import { afterEach, expect, it, vi } from 'vitest';
import { WarFileUploader } from './war-file-uploader.js';

async function mount(props: Record<string, unknown> = {}): Promise<WarFileUploader> {
  const element = document.createElement('war-file-uploader') as WarFileUploader;
  Object.assign(element, props);
  document.body.append(element);
  await element.updateComplete;
  return element;
}

const file = () => new File(['hello'], 'a.txt', { type: 'text/plain' });

function drop(): Event {
  const event = new Event('drop', { bubbles: true, cancelable: true });
  Object.defineProperty(event, 'dataTransfer', {
    value: { types: ['Files'], files: [file()] },
  });
  document.dispatchEvent(event);
  return event;
}

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

it('loads no page input code for a plain uploader', async () => {
  const load = vi.spyOn(WarFileUploader.features['pageInput'], 'load');
  await mount();
  expect(drop().defaultPrevented).toBe(false);
  expect(load).not.toHaveBeenCalled();
});

it('adds a file dropped on the page when page-drop is set at creation', async () => {
  const element = await mount({ pageDrop: true });
  expect(drop().defaultPrevented).toBe(true);
  expect(element.items).toHaveLength(1);
});

it('adds a file dropped on the page when page-drop is set later', async () => {
  const element = await mount();
  element.pageDrop = true;
  await element.updateComplete;
  expect(drop().defaultPrevented).toBe(true);
  expect(element.items).toHaveLength(1);
});

it('opens the preview on the first call and reads the text of the file', async () => {
  const element = await mount();
  element.addFiles([file()]);
  await element.updateComplete;
  await element.preview(element.items[0]!.id);
  await element.updateComplete;
  expect(element.shadowRoot!.querySelector('dialog')?.textContent).toContain('hello');
});

/** The refused files, which the element keeps as protected state. */
const refused = (element: WarFileUploader) =>
  (element as unknown as { rejected: { message: string }[] }).rejected;

const pdf = () => new File(['/Type /Page /Encrypt '], 'a.pdf', { type: 'application/pdf' });

it('rejects a file by a rule set at creation, before the checks have loaded', async () => {
  const element = await mount({ initialFiles: [pdf()], documentRules: { blockProtected: true } });
  await vi.waitFor(() => expect(refused(element)).toHaveLength(1));
  expect(element.items).toHaveLength(0);
});

it('runs a validator set later', async () => {
  const element = await mount();
  element.validators = [() => 'no'];
  element.addFiles([file()]);
  await vi.waitFor(() => expect(refused(element)[0]?.message).toBe('no'));
});
