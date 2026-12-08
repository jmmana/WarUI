import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-modal.js';
import type { WarModal, WarModalOpenChangeDetail } from './war-modal.js';

async function mount(
  markup: string,
  setup: Partial<WarModal> = {},
): Promise<WarModal> {
  document.body.innerHTML = `<button id="trigger">Open</button><war-modal>${markup}</war-modal>`;
  const modal = document.querySelector('war-modal') as WarModal;
  Object.assign(modal, { heading: 'Title' }, setup);
  document.getElementById('trigger')!.focus();
  await modal.updateComplete;
  return modal;
}
async function open(modal: WarModal): Promise<HTMLDialogElement> {
  modal.show();
  await modal.updateComplete;
  return modal.shadowRoot!.querySelector('dialog')!;
}
const escape = (node: Element) =>
  node.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'Escape',
      bubbles: true,
      composed: true,
      cancelable: true,
    }),
  );
const backdrop = (dialog: HTMLDialogElement) => {
  dialog.dispatchEvent(new Event('pointerdown', { bubbles: true }));
  dialog.click();
};
const css = () =>
  String(
    (customElements.get('war-modal') as unknown as { styles: unknown[] })
      .styles,
  );

afterEach(() => {
  document.body.innerHTML = '';
});

describe('WarModal', () => {
  it('MODA-A01-F01 opens, closes and reports the state', async () => {
    const modal = await mount('Body');
    const seen: boolean[] = [];
    modal.addEventListener('war-open-change', (event) =>
      seen.push((event as CustomEvent<WarModalOpenChangeDetail>).detail.open),
    );
    const dialog = await open(modal);
    expect(dialog.open).toBe(true);
    modal.close();
    await modal.updateComplete;
    expect(dialog.open).toBe(false);
    expect(seen).toEqual([true, false]);
  });
  it('MODA-A01-F02 dims the page with a token based backdrop', () => {
    expect(css()).toContain('dialog::backdrop');
    expect(css()).toContain('--war-modal-backdrop');
  });
  it('MODA-A01-F03 applies Escape, backdrop and veto rules', async () => {
    const modal = await mount('Body');
    let dialog = await open(modal);
    backdrop(dialog);
    expect(modal.open).toBe(false);
    await modal.updateComplete;
    modal.noEscape = true;
    modal.noBackdropClose = true;
    dialog = await open(modal);
    escape(dialog);
    backdrop(dialog);
    expect(modal.open).toBe(true);
    modal.noEscape = false;
    const veto = (event: Event) => event.preventDefault();
    modal.addEventListener('war-close-request', veto);
    escape(dialog);
    expect(modal.open).toBe(true);
    modal.removeEventListener('war-close-request', veto);
    escape(dialog);
    expect(modal.open).toBe(false);
  });
  it('MODA-A01-F04 locks page scrolling only while open', async () => {
    const modal = await mount('Body');
    await open(modal);
    expect(document.documentElement.style.overflow).toBe('hidden');
    modal.remove();
    expect(document.documentElement.style.overflow).toBe('');
  });
  it('MODA-A01-F09 returns focus to the trigger', async () => {
    const modal = await mount('<input />');
    await open(modal);
    expect(document.activeElement).toBe(modal.querySelector('input'));
    modal.close();
    await modal.updateComplete;
    expect(document.activeElement?.id).toBe('trigger');
  });
  it('MODA-A02-F01 supports size presets and a custom width', async () => {
    const modal = await mount('Body', { size: 'lg' });
    expect((await open(modal)).dataset.size).toBe('lg');
    expect(css()).toContain('var(--war-modal-width, var(--_size))');
  });
  it('MODA-A02-F05 renders header, body and footer regions', async () => {
    const modal = await mount('Body<button slot="footer">OK</button>');
    await open(modal);
    await modal.updateComplete;
    const root = modal.shadowRoot!;
    expect(root.querySelector('header')).toBeTruthy();
    expect(root.querySelector('.body slot')).toBeTruthy();
    expect(root.querySelector('footer')!.hidden).toBe(false);
  });
  it('MODA-A02-F06 adapts to narrow screens', () => {
    expect(css()).toContain('@media (max-width: 40rem)');
  });
  it('MODA-A03-F04 closes on a dialog form with the submitter value', async () => {
    const modal = await mount(
      '<form method="dialog"><input required /><button value="save">Save</button></form>',
    );
    await open(modal);
    const listener = vi.fn();
    modal.addEventListener('war-open-change', listener);
    const form = modal.querySelector('form')!;
    form.dispatchEvent(
      new SubmitEvent('submit', {
        bubbles: true,
        cancelable: true,
        submitter: modal.querySelector('button')!,
      }),
    );
    expect(modal.open).toBe(false);
    expect((listener.mock.calls[0]![0] as CustomEvent).detail).toMatchObject({
      reason: 'submit',
      returnValue: 'save',
    });
  });
  it('MODA-A06-F01 shows title, subtitle and close button', async () => {
    const modal = await mount('Body', {
      subtitle: 'More',
      closeLabel: 'Dismiss',
    });
    await open(modal);
    const root = modal.shadowRoot!;
    expect(root.querySelector('h2')!.textContent).toBe('Title');
    expect(root.querySelector('p')!.textContent).toBe('More');
    root.querySelector<HTMLButtonElement>('[aria-label="Dismiss"]')!.click();
    expect(modal.open).toBe(false);
  });
  it('MODA-A06-F03 arranges footer buttons and closes from them', async () => {
    const modal = await mount(
      '<button slot="footer" data-war-close="cancel">Cancel</button>',
      { footerLayout: 'between' },
    );
    await open(modal);
    expect(modal.shadowRoot!.querySelector('footer')!.dataset.layout).toBe(
      'between',
    );
    modal.querySelector('button')!.click();
    expect(modal.open).toBe(false);
  });
  it('MODA-A04-F01 cycles Tab inside the dialog', async () => {
    const modal = await mount('<input /><button slot="footer">OK</button>');
    await open(modal);
    await modal.updateComplete;
    const tab = () =>
      document.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Tab', cancelable: true }),
      );
    tab();
    expect(document.activeElement).toBe(modal.querySelector('button'));
    tab();
    tab();
    expect(document.activeElement).toBe(modal.querySelector('input'));
  });
  it('MODA-A04-F02 focuses the requested initial target', async () => {
    const modal = await mount('<input /><input id="second" />', {
      initialFocus: '#second',
    });
    await open(modal);
    expect(document.activeElement?.id).toBe('second');
  });
  it('MODA-A04-F07 uses the native modal state that makes the page inert', async () => {
    const modal = await mount('Body');
    const spy = vi.spyOn(
      modal.shadowRoot!.querySelector('dialog')!,
      'showModal',
    );
    await open(modal);
    expect(spy).toHaveBeenCalledOnce();
  });
  it('MODA-A04-F09 sets roles and labelling', async () => {
    const modal = await mount('Sure?', { kind: 'alertdialog' });
    const dialog = await open(modal);
    expect(dialog.getAttribute('role')).toBe('alertdialog');
    expect(dialog.getAttribute('aria-labelledby')).toBe('title');
    expect(dialog.getAttribute('aria-describedby')).toBe('body');
    modal.heading = '';
    modal.label = 'Confirm';
    await modal.updateComplete;
    expect(dialog.getAttribute('aria-label')).toBe('Confirm');
  });
  it('MODA-A08-F02 applies light, dark and auto themes', async () => {
    const modal = await mount('Body', { theme: 'dark' });
    expect(modal.getAttribute('data-war-theme')).toBe('dark');
    modal.theme = 'auto';
    await modal.updateComplete;
    expect(modal.hasAttribute('data-war-theme')).toBe(false);
  });
  it('MODA-A08-F05 exposes its parts', async () => {
    const modal = await mount('Body', { subtitle: 'More' });
    const parts = [...modal.shadowRoot!.querySelectorAll('[part]')].map(
      (node) => node.getAttribute('part'),
    );
    expect(parts).toEqual([
      'dialog',
      'header',
      'title',
      'subtitle',
      'close',
      'body',
      'footer',
    ]);
  });
  it('MODA-A10-F02 leaves open to the host in controlled mode', async () => {
    const modal = await mount('Body', { controlled: true, open: true });
    escape(modal.shadowRoot!.querySelector('dialog')!);
    expect(modal.open).toBe(true);
  });
});

describe('WarModal with shadow DOM controls', () => {
  it('keeps focus on a control inside the shadow root of slotted content', async () => {
    customElements.define(
      'test-shadow-action',
      class extends HTMLElement {
        constructor() {
          super();
          this.attachShadow({ mode: 'open' }).innerHTML =
            '<button type="button">Go</button>';
        }
      },
    );
    const modal = document.createElement('war-modal');
    modal.innerHTML = '<test-shadow-action slot="footer"></test-shadow-action>';
    document.body.append(modal);
    await open(modal);
    const inner = modal
      .querySelector('test-shadow-action')!
      .shadowRoot!.querySelector('button')!;
    inner.focus();
    expect(
      modal.querySelector('test-shadow-action')!.shadowRoot!.activeElement,
    ).toBe(inner);
  });
});

describe('WarModal initial focus with shadow DOM controls', () => {
  it('prefers a control inside slotted shadow content to the close button', async () => {
    customElements.define(
      'test-shadow-first',
      class extends HTMLElement {
        constructor() {
          super();
          this.attachShadow({ mode: 'open' }).innerHTML =
            '<button type="button">Go</button>';
        }
      },
    );
    const modal = document.createElement('war-modal');
    modal.innerHTML = '<test-shadow-first slot="footer"></test-shadow-first>';
    document.body.append(modal);
    await open(modal);
    const host = modal.querySelector('test-shadow-first')!;
    expect(host.shadowRoot!.activeElement).not.toBeNull();
  });
});
