import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-modal.js';
import {
  modalAlert,
  modalConfirm,
  modalConsent,
  modalPick,
  modalPrompt,
  modalTour,
  openModalByName,
  queueModal,
  registerModal,
} from './modal-flows.js';
import type { WarModal } from './war-modal.js';

const tick = () => new Promise((resolve) => setTimeout(resolve, 0));
const current = () => document.querySelector('war-modal')!;
const shadow = <T extends Element = HTMLElement>(
  modal: WarModal,
  selector: string,
) => modal.shadowRoot!.querySelector<T>(selector)!;
async function press(value: string) {
  await tick();
  await current().updateComplete;
  shadow(current(), `[data-value="${value}"]`).click();
  await tick();
}
async function open(setup: Partial<WarModal> = {}, markup = 'Body') {
  const modal = document.createElement('war-modal');
  modal.innerHTML = markup;
  Object.assign(modal, { heading: 'Title' }, setup);
  document.body.append(modal);
  await modal.updateComplete;
  modal.show();
  await modal.updateComplete;
  await modal.updateComplete;
  return modal;
}

afterEach(() => {
  document.body.innerHTML = '';
  localStorage.clear();
});

describe('WarModal presets', () => {
  it('MODA-A03-F01 alerts and confirms', async () => {
    const alert = modalAlert({ heading: 'Hi' });
    await press('ok');
    await alert;
    const yes = modalConfirm({ heading: 'Sure?', confirmLabel: 'Yes' });
    await press('confirm');
    await expect(yes).resolves.toBe(true);
    expect(document.querySelector('war-modal')).toBeNull();
  });
  it('MODA-A03-F02 validates a prompt', async () => {
    const answer = modalPrompt({
      heading: 'Name',
      validate: (value) => (value ? '' : 'Required'),
    });
    await press('confirm');
    expect(current().textContent).toContain('Required');
    current().querySelector('input')!.value = 'Ana';
    await press('confirm');
    await expect(answer).resolves.toBe('Ana');
  });
  it('MODA-A03-F03 requires typing before a destructive action', async () => {
    const modal = await open({
      dangerLevel: 'type',
      confirmText: 'DELETE',
      buttons: [{ value: 'go', label: 'Delete', variant: 'danger' }],
    });
    modal.activate('go');
    expect(modal.open).toBe(true);
    const input = shadow<HTMLInputElement>(
      modal,
      '[part="confirm-text"] input',
    );
    input.value = 'DELETE';
    input.dispatchEvent(new Event('input'));
    modal.activate('go');
    expect(modal.open).toBe(false);
  });
  it('MODA-A03-F04 and A05-F05 show busy and errors on submit', async () => {
    let attempt = 0;
    const modal = await open({
      buttons: [{ value: 'save', label: 'Save' }],
      onConfirm: async () => {
        await tick();
        if (!attempt++) throw new Error('Offline');
      },
    });
    modal.activate('save');
    expect(modal.busy).toBe(true);
    modal.close.call(modal, '');
    modal.open = true;
    await tick();
    await tick();
    await modal.updateComplete;
    expect(shadow(modal, '[part="failure"]').textContent).toContain('Offline');
    modal.activate('save');
    await tick();
    await tick();
    expect(modal.open).toBe(false);
  });
  it('MODA-A03-F05 guards unsaved changes', async () => {
    const modal = await open({ dirty: true });
    shadow(modal, '[part="close"]').click();
    await modal.updateComplete;
    expect(modal.open).toBe(true);
    shadow(modal, '[part="discard"] [data-variant="danger"]').click();
    expect(modal.open).toBe(false);
    await modal.updateComplete;
    modal.dirty = false;
    modal.guard = () => Promise.resolve(false);
    modal.show();
    await modal.updateComplete;
    shadow(modal, '[part="close"]').click();
    await tick();
    expect(modal.open).toBe(true);
  });
  it('MODA-A03-F06 validates wizard steps', async () => {
    const modal = await open(
      { steps: ['One', 'Two'] },
      '<div slot="step-0"><input required /></div><div slot="step-1">Done</div>',
    );
    expect(modal.next()).toBe(false);
    modal.querySelector('input')!.value = 'x';
    expect(modal.next()).toBe(true);
    modal.back();
    expect(modal.step).toBe(0);
    modal.next();
    modal.next();
    expect(modal.open).toBe(false);
  });
  it('MODA-A03-F07 browses and zooms media', async () => {
    const modal = await open({
      media: [
        { src: 'a.png', alt: 'A' },
        { src: 'b.png', alt: 'B', caption: 'Second' },
      ],
    });
    modal.showMedia(-1);
    await modal.updateComplete;
    expect(shadow(modal, 'figcaption').textContent).toContain('Second');
    shadow(modal, '[aria-label="Zoom in"]').click();
    await modal.updateComplete;
    expect(shadow(modal, '.media').style.cssText).toContain('1.5');
  });
  it('MODA-A03-F08 stacks non-blocking notices', async () => {
    const first = await open({ mode: 'toast' });
    const second = await open({ mode: 'toast' });
    expect(document.documentElement.style.overflow).toBe('');
    expect(shadow(second, 'dialog').style.cssText).toContain('--_stack');
    expect(first.open).toBe(true);
  });
  it('MODA-A03-F09 filters and returns a selection', async () => {
    const picked = modalPick({
      heading: 'Pick',
      items: ['Apple', 'Pear'],
      multiple: true,
    });
    await tick();
    const search =
      current().querySelector<HTMLInputElement>('[type="search"]')!;
    search.value = 'pe';
    search.dispatchEvent(new Event('input'));
    expect(current().querySelector('label')!.hidden).toBe(true);
    current().querySelector<HTMLInputElement>('[value="Pear"]')!.click();
    await press('confirm');
    await expect(picked).resolves.toEqual(['Pear']);
  });
  it('MODA-A03-F10 runs a tour once', async () => {
    const run = modalTour([{ heading: 'A', text: 'a' }], { persistKey: 't' });
    await press('next');
    await expect(run).resolves.toBe('done');
    await expect(
      modalTour([{ heading: 'A', text: 'a' }], { persistKey: 't' }),
    ).resolves.toBe('seen');
  });
  it('MODA-A03-F11 preselects nothing in consent', async () => {
    const answer = modalConsent([{ id: 'ads', label: 'Ads' }], {
      heading: 'Privacy',
    });
    await tick();
    expect(current().querySelector('input')!.checked).toBe(false);
    await press('confirm');
    await expect(answer).resolves.toEqual({ ads: false });
  });
  it('MODA-A03-F12 renders a template with data', async () => {
    const modal = await open({
      template: (data) => `Total ${String(data)}`,
      data: 7,
    });
    expect(shadow(modal, '.body').textContent).toContain('Total 7');
  });
});

describe('WarModal data and integration', () => {
  it('MODA-A05-F01 distinguishes dismissal from a result', async () => {
    const answer = modalConfirm({ heading: 'Q' });
    await tick();
    current().close();
    await expect(answer).resolves.toBe(false);
  });
  it('MODA-A05-F02 opens modals by name', async () => {
    registerModal('hello', ({ who }) => ({
      heading: `Hello ${String(who)}`,
      buttons: [{ value: 'ok', label: 'OK' }],
    }));
    const outcome = openModalByName('hello', { who: 'Ana' });
    await press('ok');
    expect((await outcome).modal.heading).toBe('Hello Ana');
    await expect(openModalByName('nope')).rejects.toThrow('Unknown modal');
  });
  it('MODA-A05-F03 queues by priority and merges duplicates', async () => {
    const options = (heading: string) => ({
      heading,
      buttons: [{ value: 'ok', label: 'OK' }],
    });
    const low = queueModal(options('low'), { key: 'a' });
    const high = queueModal(options('high'), { priority: 5 });
    expect(queueModal(options('low'), { key: 'a' })).toBe(low);
    await tick();
    expect(current().heading).toBe('high');
    await press('ok');
    await high;
    await press('ok');
    await low;
  });
  it('MODA-A05-F04 resets forms on close when asked', async () => {
    const modal = await open(
      { resetOnClose: true },
      '<form><input name="n" /></form>',
    );
    modal.querySelector('input')!.value = 'x';
    modal.close();
    expect(modal.querySelector('input')!.value).toBe('');
  });
  it('MODA-A05-F06 loads lazily and retries failures', async () => {
    let calls = 0;
    const loader = vi.fn(() =>
      calls++ ? Promise.resolve('Loaded') : Promise.reject(new Error('No')),
    );
    const modal = await open({ loader });
    await tick();
    await modal.updateComplete;
    expect(shadow(modal, '[part="failure"]')).toBeTruthy();
    await modal.retry();
    await modal.updateComplete;
    expect(shadow(modal, '.body').textContent).toContain('Loaded');
  });
  it('MODA-A05-F07 emits a cancelable lifecycle', async () => {
    const seen: string[] = [];
    const names = ['before-open', 'after-open', 'after-close'];
    for (const name of names)
      document.addEventListener(`war-${name}`, () => seen.push(name), {
        once: true,
      });
    const modal = await open();
    modal.close();
    await modal.updateComplete;
    expect(seen).toEqual(names);
    modal.addEventListener('war-before-open', (e) => e.preventDefault());
    modal.show();
    expect(modal.open).toBe(false);
  });
  it('MODA-A05-F08 sandboxes frames and trusts one origin', async () => {
    const modal = await open({
      frameSrc: 'about:blank',
      frameOrigin: 'https://trusted.test',
    });
    const frame = shadow<HTMLIFrameElement>(modal, 'iframe');
    expect(frame.getAttribute('sandbox')).not.toContain('same-origin');
    window.dispatchEvent(
      new MessageEvent('message', {
        data: { type: 'war-modal-close' },
        origin: 'https://evil.test',
        source: frame.contentWindow,
      }),
    );
    expect(modal.open).toBe(true);
  });
  it('MODA-A05-F09 builds a print copy without controls', async () => {
    const modal = await open(
      {},
      '<p>Total</p><button>X</button><button slot="footer">OK</button>',
    );
    const copy = modal.printableContent();
    expect(copy.querySelector('button')).toBeNull();
    expect(copy.textContent).toContain('Title');
  });
  it('MODA-A05-F10 and F12 expose local stats and state', async () => {
    const modal = await open();
    expect(modal.getState().open).toBe(true);
    modal.close();
    expect(modal.getStats()).toEqual({ opens: 1, closes: { api: 1 } });
    modal.resetStats();
    expect(modal.getStats().opens).toBe(0);
  });
  it('MODA-A05-F11 remembers dismissals', async () => {
    const modal = await open({ persistKey: 'p', dontShowAgain: true });
    shadow<HTMLInputElement>(modal, '[part="remember"] input').click();
    modal.close();
    await modal.updateComplete;
    modal.show();
    expect(modal.open).toBe(false);
    modal.forget();
    modal.show();
    expect(modal.open).toBe(true);
  });
});
