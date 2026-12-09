import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-modal.js';
import type { WarModal } from './war-modal.js';

async function open(setup: Partial<WarModal> = {}, markup = 'Body') {
  document.body.innerHTML = '<button id="trigger">Open</button>';
  document.getElementById('trigger')!.focus();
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
const dialog = (modal: WarModal) => modal.shadowRoot!.querySelector('dialog')!;
const part = (modal: WarModal, name: string) =>
  modal.shadowRoot!.querySelector<HTMLElement>(`[part="${name}"]`);
const press = (node: Element, init: KeyboardEventInit) =>
  node.dispatchEvent(
    new KeyboardEvent('keydown', {
      bubbles: true,
      composed: true,
      cancelable: true,
      ...init,
    }),
  );
const buttons = [
  { value: 'del', label: 'Delete', variant: 'danger' as const },
  { value: 'save', label: 'Save', hint: 'Stores the draft' },
];

afterEach(() => {
  vi.useRealTimers();
  document.body.innerHTML = '';
});

describe('WarModal actions and accessibility', () => {
  it('MODA-A04-F03 moves with arrows inside a group', async () => {
    const modal = await open(
      {},
      '<div data-war-group><button id="a">A</button><button hidden>x</button><button id="b">B</button></div>',
    );
    press(modal.querySelector('#a')!, { key: 'ArrowRight' });
    expect(document.activeElement?.id).toBe('b');
  });
  it('MODA-A04-F04 runs scoped shortcuts', async () => {
    const modal = await open({ shortcuts: { 'ctrl+s': 'save' } }, '<input />');
    press(modal.querySelector('input')!, { key: 's', ctrlKey: true });
    expect(modal.open).toBe(false);
    expect(modal.keymap()['ctrl+s']).toBe('save');
  });
  it('MODA-A04-F05 can keep focus where it is on close', async () => {
    const modal = await open({ noRestoreFocus: true }, '<input />');
    modal.close();
    await modal.updateComplete;
    expect(document.activeElement?.id).not.toBe('trigger');
  });
  it('MODA-A04-F06 closes on browser back', async () => {
    const modal = await open({ closeOnBack: true });
    window.dispatchEvent(new Event('popstate'));
    expect(modal.open).toBe(false);
  });
  it('MODA-A04-F08 keeps the focused field in view', async () => {
    const modal = await open({}, '<input />');
    const input = modal.querySelector('input')!;
    const scroll = vi.fn();
    input.scrollIntoView = scroll;
    input.dispatchEvent(
      new FocusEvent('focusin', { bubbles: true, composed: true }),
    );
    expect(scroll).toHaveBeenCalled();
  });
  it('MODA-A04-F10 and A07-F04 announce open and close', async () => {
    vi.useFakeTimers();
    const modal = await open();
    vi.advanceTimersByTime(200);
    expect(document.body.textContent).toContain('Title opened');
    modal.close();
    expect(modal.describeChanges()).toEqual(['Title opened', 'Title closed']);
  });
  it('MODA-A04-F11 summarises errors and focuses the first', async () => {
    const modal = await open(
      {},
      '<form method="dialog"><input aria-label="n" name="name" required /><button>Go</button></form>',
    );
    modal.querySelector('form')!.requestSubmit();
    await Promise.resolve();
    await modal.updateComplete;
    expect(part(modal, 'errors')!.textContent).toContain('name');
    expect(document.activeElement).toBe(modal.querySelector('input'));
  });
  it('MODA-A04-F12 and A07-F02 document keys', async () => {
    const modal = await open({ showKeys: true, movable: true });
    expect(part(modal, 'keys')!.textContent).toContain('Escape');
    expect(modal.keymap().Arrows).toBeDefined();
  });
  it('MODA-A06-F02 styles severity with icon and role', async () => {
    const modal = await open({ severity: 'danger' });
    expect(dialog(modal).getAttribute('role')).toBe('alertdialog');
    expect(part(modal, 'icon')!.textContent).toBeTruthy();
  });
  it('MODA-A06-F04 runs the default action but never a destructive one', async () => {
    const modal = await open(
      { buttons, defaultAction: 'del' },
      '<input aria-label="x" />',
    );
    press(modal.querySelector('input')!, { key: 'Enter' });
    expect(modal.open).toBe(true);
    modal.defaultAction = 'save';
    press(modal.querySelector('input')!, { key: 'Enter' });
    expect(modal.open).toBe(false);
  });
  it('MODA-A06-F05 blocks interaction while loading', async () => {
    const modal = await open({ loading: true, buttons });
    expect(part(modal, 'overlay')).toBeTruthy();
    modal.activate('save');
    expect(modal.open).toBe(true);
  });
  it('MODA-A06-F06, F07, F10, F11 render hero, depth, badge and stickiness', async () => {
    const modal = await open(
      {
        heroHeight: '8rem',
        elevation: 2,
        dividers: true,
        headerBadge: '3',
        noSticky: true,
      },
      '<img slot="hero" alt="" />',
    );
    expect(part(modal, 'hero')).toBeTruthy();
    expect(dialog(modal).dataset.elevation).toBe('2');
    expect(dialog(modal).dataset.scrollSticky).toBe('false');
    expect(part(modal, 'badge')!.textContent).toBe('3');
  });
  it('MODA-A06-F08 and F09 vary the backdrop and cut a spotlight', async () => {
    const modal = await open({
      backdropVariant: 'blur',
      spotlight: '#trigger',
    });
    expect(dialog(modal).dataset.backdrop).toBe('blur');
    expect(part(modal, 'spotlight')!.style.width).toBe('16px');
  });
  it('MODA-A06-F12 draws attention with a text cue', async () => {
    const modal = await open({ attentionEffect: 'pulse' });
    modal.attention();
    await modal.updateComplete;
    expect(dialog(modal).dataset.attention).toBe('pulse');
    expect(part(modal, 'cue')).toBeTruthy();
  });
  it('MODA-A07-F01, F05 name, describe and report', async () => {
    const modal = await open({
      description: 'Removes a file',
      textAlternative: 'Chart: up 3',
      buttons,
    });
    expect(dialog(modal).getAttribute('aria-describedby')).toBe('description');
    expect(modal.describe()).toContain('Chart: up 3');
    expect(modal.describe()).toContain('Delete, Save');
    const seen = vi.fn();
    modal.addEventListener('war-diagnostic', seen);
    modal.close();
    await modal.updateComplete;
    modal.heading = '';
    modal.show();
    await modal.updateComplete;
    expect(seen).toHaveBeenCalled();
  });
  it('MODA-A07-F03 focuses into the dialog', async () => {
    const modal = await open({}, '<input />');
    modal.focus();
    expect(document.activeElement).toBe(modal.querySelector('input'));
  });
  it('MODA-A07-F06, F07, F08 expose positions and dismissible tooltips', async () => {
    const modal = await open({ buttons });
    const save = modal.shadowRoot!.querySelector<HTMLElement>(
      '[data-value="save"]',
    )!;
    expect(save.getAttribute('aria-posinset')).toBe('2');
    save.focus();
    save.dispatchEvent(new FocusEvent('focus'));
    await modal.updateComplete;
    expect(part(modal, 'tooltip')!.hidden).toBe(false);
    press(save, { key: 'Escape' });
    await modal.updateComplete;
    expect(part(modal, 'tooltip')!.hidden).toBe(true);
    expect(modal.open).toBe(true);
  });
  it('MODA-A07-F10 lets motion be reduced', async () => {
    const modal = await open({ motion: 'reduce' });
    expect(dialog(modal).dataset.motion).toBe('reduce');
  });
});
