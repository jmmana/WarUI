import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { WarAlertDialog } from './war-alert-dialog.js';
import { type Decisions, decisions } from './alert-dialog-decisions.js';
import * as flows from './alert-dialog-confirm-flows.js';

const realImport = decisions.importModule;

beforeEach(() => {
  delete decisions.module;
  delete decisions.load;
});

afterEach(() => {
  decisions.importModule = realImport;
  document.body.replaceChildren();
});

/** Holds the download of the confirm flow until `arrive` or `fail` is called. */
function holdDownload() {
  let arrive!: () => void;
  let fail!: () => void;
  const chunk = new Promise<Decisions>((resolve, reject) => {
    arrive = () => resolve(flows);
    fail = () => reject(new Error('offline'));
  });
  decisions.importModule = () => chunk;
  return { arrive, fail };
}

/** Lets the downloads and the updates that follow them finish. */
const settle = () => new Promise((resolve) => setTimeout(resolve, 20));

/** An open danger dialog with spies on everything a confirm does. */
async function openDialog(props: Partial<WarAlertDialog> = {}) {
  const action = vi.fn(async () => {});
  const second = vi.fn(async () => {});
  const after = vi.fn(async () => {});
  const dialog = new WarAlertDialog();
  Object.assign(dialog, {
    heading: 'Delete project?',
    intent: 'danger',
    confirmLabel: 'Delete',
    secondaryLabel: 'Archive',
    confirmAction: action,
    secondaryAction: second,
    afterConfirmAction: after,
    ...props,
  });
  const confirmed = vi.fn();
  dialog.addEventListener('war-confirm', confirmed);
  document.body.append(dialog);
  dialog.open = true;
  await settle();
  const press = (part: string) =>
    dialog.shadowRoot!.querySelector<HTMLElement>(`[part="${part}"]`)!.click();
  const banner = () =>
    dialog.shadowRoot!.querySelector('[part="error"]')!.textContent.trim();
  return { dialog, action, second, after, confirmed, press, banner };
}

it('confirms once when pressed several times before the code arrives', async () => {
  const chunk = holdDownload();
  const { dialog, action, after, confirmed, press } = await openDialog({
    confirmAction: undefined,
  });
  press('confirm');
  press('confirm');
  void dialog.confirm();
  press('secondary');
  expect(confirmed).not.toHaveBeenCalled();
  chunk.arrive();
  await settle();
  expect(confirmed).toHaveBeenCalledOnce();
  expect(after).toHaveBeenCalledOnce();
  expect(action).not.toHaveBeenCalled();
  expect(dialog.open).toBe(false);
});

it('runs the secondary action once when pressed twice early', async () => {
  const chunk = holdDownload();
  const { second, action, press } = await openDialog();
  press('secondary');
  press('secondary');
  press('confirm');
  chunk.arrive();
  await settle();
  expect(second).toHaveBeenCalledOnce();
  expect(action).not.toHaveBeenCalled();
});

it.each(['cancel', 'escape'] as const)(
  'drops an early press after %s, also when the dialog reopens',
  async (reason) => {
    const chunk = holdDownload();
    const { dialog, action, second, confirmed, press } = await openDialog();
    press('confirm');
    dialog.close(reason);
    expect(dialog.open).toBe(false);
    dialog.open = true;
    // Not `updateComplete`: it waits for the download this test holds.
    await settle();
    chunk.arrive();
    await settle();
    expect(confirmed).not.toHaveBeenCalled();
    expect(action).not.toHaveBeenCalled();
    expect(second).not.toHaveBeenCalled();
    press('confirm');
    await settle();
    expect(action).toHaveBeenCalledOnce();
  },
);

it('drops an early press when the dialog leaves the page', async () => {
  const chunk = holdDownload();
  const { dialog, action, press } = await openDialog();
  press('confirm');
  dialog.remove();
  chunk.arrive();
  await settle();
  expect(action).not.toHaveBeenCalled();
});

it('shows an error when the code fails, and the next press tries again', async () => {
  decisions.importModule = () => Promise.reject(new Error('offline'));
  const { dialog, action, press, banner } = await openDialog();
  const errors = vi.fn();
  dialog.addEventListener('war-confirm-error', errors);
  press('confirm');
  await settle();
  expect(banner()).not.toBe('');
  expect(errors).toHaveBeenCalledOnce();
  expect(dialog.open).toBe(true);
  expect(action).not.toHaveBeenCalled();
  decisions.importModule = realImport;
  press('confirm');
  await settle();
  expect(action).toHaveBeenCalledOnce();
  expect(dialog.open).toBe(false);
});

it('still cancels when the code never arrives', async () => {
  holdDownload();
  const { dialog, action } = await openDialog();
  const answer = dialog.show();
  void dialog.confirm();
  dialog.shadowRoot!.querySelector<HTMLElement>('[part="cancel"]')!.click();
  await expect(answer).resolves.toMatchObject({ confirmed: false });
  expect(dialog.open).toBe(false);
  expect(action).not.toHaveBeenCalled();
});

it('still closes on Escape when the code failed', async () => {
  decisions.importModule = () => Promise.reject(new Error('offline'));
  const { dialog } = await openDialog();
  const modal = dialog.shadowRoot!.querySelector('war-modal')!;
  modal.dispatchEvent(
    new CustomEvent('war-close-request', { detail: { reason: 'escape' } }),
  );
  expect(dialog.open).toBe(false);
});
