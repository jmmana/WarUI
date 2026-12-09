import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-alert-dialog.js';
import type { WarAlertDialog } from './war-alert-dialog.js';

const flush = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

async function mount(props: Partial<WarAlertDialog> = {}) {
  const trigger = document.body.appendChild(document.createElement('button'));
  trigger.focus();
  const dialog = document.createElement('war-alert-dialog');
  Object.assign(dialog, { heading: 'Delete?', open: true, ...props });
  document.body.append(dialog);
  await dialog.updateComplete;
  await flush();
  const native = () =>
    dialog
      .shadowRoot!.querySelector('war-modal')!
      .shadowRoot!.querySelector('dialog')!;
  const part = (name: string) =>
    dialog.shadowRoot!.querySelector<HTMLElement>(`[part=${name}]`)!;
  const focused = () => dialog.shadowRoot!.activeElement;
  const key = (init: KeyboardEventInit) =>
    (focused() ?? dialog).dispatchEvent(
      new KeyboardEvent('keydown', {
        bubbles: true,
        composed: true,
        cancelable: true,
        ...init,
      }),
    );
  return { trigger, dialog, part, focused, key, native };
}

describe('war-alert-dialog', () => {
  afterEach(() => document.body.replaceChildren());

  it('ALERT-A01-F02 reports the user closing through war-open-change', async () => {
    const { dialog, part } = await mount();
    const seen = vi.fn();
    dialog.addEventListener('war-open-change', (e) => {
      seen((e as CustomEvent<unknown>).detail);
    });
    part('cancel').click();
    expect(seen).toHaveBeenCalledWith({ open: false, reason: 'cancel' });
    expect(dialog.open).toBe(false);
    dialog.open = true;
    await dialog.updateComplete;
    dialog.addEventListener('war-open-change', (e) => e.preventDefault());
    part('cancel').click();
    expect(dialog.open).toBe(true);
  });

  it('ALERT-A01-F03 ignores the backdrop unless enabled', async () => {
    const { dialog, native } = await mount();
    const backdrop = () => {
      native().dispatchEvent(new Event('pointerdown'));
      native().click();
    };
    backdrop();
    expect(dialog.open).toBe(true);
    dialog.closeOnBackdrop = true;
    backdrop();
    expect(dialog.open).toBe(false);
  });

  it('ALERT-A01-F04 applies the Escape policy', async () => {
    const { dialog, key } = await mount({ closeOnEscape: false });
    key({ key: 'Escape' });
    expect(dialog.open).toBe(true);
    dialog.closeOnEscape = true;
    key({ key: 'Escape' });
    expect(dialog.open).toBe(false);
  });

  it('ALERT-A02-F01, F03, A03-F01, A05-F01 exposes intent, text and roles', async () => {
    const { dialog, part, native } = await mount({
      intent: 'danger',
      subtitle: 'Permanent',
      description: 'All data is removed.',
      confirmLabel: 'Delete',
      confirmVariant: 'ghost',
    });
    expect(dialog.getAttribute('intent')).toBe('danger');
    const panel = native();
    expect(panel.getAttribute('role')).toBe('alertdialog');
    expect(panel.getAttribute('aria-modal')).toBe('true');
    const body = dialog.shadowRoot!.querySelector('war-modal')!.textContent;
    expect(body).toContain('Permanent');
    expect(body).toContain('All data is removed.');
    expect(part('confirm').textContent?.trim()).toBe('Delete');
    expect(part('confirm').dataset.variant).toBe('ghost');
  });

  it('ALERT-A03-F02 locks while confirming and stays open on failure', async () => {
    let finish!: (error?: Error) => void;
    const { dialog, part, key, native } = await mount({
      confirmAction: () =>
        new Promise<void>((resolve, reject) => {
          finish = (error) => (error ? reject(error) : resolve());
        }),
    });
    part('confirm').click();
    await flush();
    expect(native().getAttribute('aria-busy')).toBe('true');
    part('cancel').click();
    key({ key: 'Escape' });
    expect(dialog.open).toBe(true);
    finish(new Error('no'));
    await flush();
    expect(dialog.loading).toBe(false);
    expect(dialog.open).toBe(true);
    part('confirm').click();
    finish();
    await flush();
    expect(dialog.open).toBe(false);
  });

  it('ALERT-A03-F04 picks the initial focus by intent or option', async () => {
    const first = await mount({ intent: 'danger' });
    expect(first.focused()).toBe(first.part('cancel'));
    document.body.replaceChildren();
    const second = await mount();
    expect(second.focused()).toBe(second.part('confirm'));
  });

  it('ALERT-A05-F02, F03 traps Tab and restores focus', async () => {
    const { trigger, dialog, part, focused, key } = await mount({
      initialFocus: 'confirm',
    });
    key({ key: 'Tab' });
    expect(focused()).toBe(part('cancel'));
    key({ key: 'Tab', shiftKey: true });
    expect(focused()).toBe(part('confirm'));
    dialog.open = false;
    await dialog.updateComplete;
    expect(document.activeElement).toBe(trigger);
  });

  it('ALERT-A06-F02, A07-F02 reflects elevation and supports default-open', async () => {
    const { dialog } = await mount({ open: false, elevated: true });
    expect(dialog.hasAttribute('elevated')).toBe(true);
    const uncontrolled = document.createElement('war-alert-dialog');
    uncontrolled.setAttribute('default-open', '');
    document.body.append(uncontrolled);
    await uncontrolled.updateComplete;
    expect(uncontrolled.open).toBe(true);
  });
});
