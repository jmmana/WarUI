import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-modal.js';
import { WarModalDismissed, type WarModal } from './war-modal.js';

async function open(setup: Partial<WarModal> = {}, markup = 'Body') {
  document.body.innerHTML = `<div id="host"></div><div id="target"></div>`;
  const modal = document.createElement('war-modal') as WarModal;
  modal.innerHTML = markup;
  Object.assign(modal, { heading: 'Title' }, setup);
  document.getElementById('host')!.append(modal);
  await modal.updateComplete;
  modal.show();
  await modal.updateComplete;
  await modal.updateComplete;
  return modal;
}
const dialog = (modal: WarModal) => modal.shadowRoot!.querySelector('dialog')!;
const part = (modal: WarModal, name: string) =>
  modal.shadowRoot!.querySelector<HTMLElement>(`[part="${name}"]`)!;
const key = (node: Element, value: string) =>
  node.dispatchEvent(
    new KeyboardEvent('keydown', { key: value, cancelable: true }),
  );

afterEach(() => {
  vi.useRealTimers();
  document.body.innerHTML = '';
  localStorage.clear();
});

describe('WarModal layering and layout', () => {
  it('MODA-A01-F05 stacks modals and limits depth', async () => {
    const first = await open();
    const second = document.createElement('war-modal') as WarModal;
    document.body.append(second);
    second.show();
    await second.updateComplete;
    expect([first.dataset.depth, second.dataset.depth]).toEqual(['1', '2']);
    const third = document.createElement('war-modal') as WarModal;
    third.maxDepth = 2;
    document.body.append(third);
    third.show();
    await third.updateComplete;
    expect(third.open).toBe(false);
    key(dialog(second), 'Escape');
    await second.updateComplete;
    expect([first.open, second.open]).toEqual([true, false]);
    expect(document.documentElement.style.overflow).toBe('hidden');
  });
  it('MODA-A01-F06 selects the animation and duration', async () => {
    const modal = await open({ transition: 'slide', duration: 300 });
    expect(dialog(modal).dataset.transition).toBe('slide');
    expect(dialog(modal).style.cssText).toContain('300ms');
  });
  it('MODA-A01-F07 switches between modal and non-modal live', async () => {
    const modal = await open({ nonModal: true });
    expect(dialog(modal).getAttribute('aria-modal')).toBe('false');
    expect(document.documentElement.style.overflow).toBe('');
    modal.nonModal = false;
    await modal.updateComplete;
    expect(document.documentElement.style.overflow).toBe('hidden');
  });
  it('MODA-A01-F08 renders in a container and returns home', async () => {
    const modal = await open({ container: '#target' });
    expect(modal.parentElement!.id).toBe('target');
    expect(dialog(modal).open).toBe(true);
    modal.close();
    await modal.updateComplete;
    expect(modal.parentElement!.id).toBe('host');
  });
  it('MODA-A01-F10 resolves or rejects a result promise', async () => {
    const modal = await open({}, '<button data-war-close="ok">OK</button>');
    modal.close();
    await modal.updateComplete;
    const accepted = modal.result();
    await modal.updateComplete;
    modal.querySelector('button')!.click();
    await expect(accepted).resolves.toBe('ok');
    await modal.updateComplete;
    const refused = modal.result();
    await modal.updateComplete;
    key(dialog(modal), 'Escape');
    await expect(refused).rejects.toBeInstanceOf(WarModalDismissed);
  });
  it('MODA-A01-F11 counts down, pauses and extends', async () => {
    vi.useFakeTimers();
    const modal = await open({ autoClose: 1000 });
    dialog(modal).dispatchEvent(new Event('pointerenter'));
    vi.advanceTimersByTime(5000);
    expect(modal.open).toBe(true);
    dialog(modal).dispatchEvent(new Event('pointerleave'));
    modal.extend(1000);
    vi.advanceTimersByTime(1500);
    expect(modal.open).toBe(true);
    vi.advanceTimersByTime(600);
    expect(modal.open).toBe(false);
  });
  it('MODA-A01-F12 follows the address', async () => {
    const modal = await open({ route: 'order-1' });
    expect(location.hash).toBe('#order-1');
    history.replaceState(null, '', location.pathname);
    window.dispatchEvent(new Event('popstate'));
    expect(modal.open).toBe(false);
  });
  it('MODA-A02-F02 and F10 place the dialog with offset and limit', async () => {
    const modal = await open({
      placement: 'top',
      offset: '3rem',
      maxHeight: '50dvh',
    });
    expect(dialog(modal).dataset.placement).toBe('top');
    expect(dialog(modal).style.cssText).toContain('3rem');
    expect(dialog(modal).style.cssText).toContain('50dvh');
  });
  it('MODA-A02-F03 goes full screen below a width', async () => {
    const modal = await open({ fullscreenBelow: 100000 });
    expect(dialog(modal).hasAttribute('data-full')).toBe(true);
  });
  it('MODA-A02-F04 offers sheets that close by swiping', async () => {
    const modal = await open({ variant: 'sheet', edge: 'bottom' });
    expect(dialog(modal).dataset.variant).toBe('sheet');
    part(modal, 'header').dispatchEvent(
      new MouseEvent('pointerdown', { clientY: 0 }),
    );
    document.dispatchEvent(new MouseEvent('pointerup', { clientY: 200 }));
    expect(modal.open).toBe(false);
  });
  it('MODA-A02-F07 resizes with limits and remembers', async () => {
    const modal = await open({ resizable: true, persistKey: 'k' });
    key(part(modal, 'resize'), 'ArrowRight');
    modal.resizeBy(-5000, -5000);
    expect(localStorage.getItem('war-modal:k:size')).toBe('240x160');
  });
  it('MODA-A02-F08 moves by keyboard and resets', async () => {
    const modal = await open({ movable: true });
    key(part(modal, 'move'), 'ArrowRight');
    await modal.updateComplete;
    expect(dialog(modal).style.cssText).toContain('16px');
    modal.resetPosition();
    await modal.updateComplete;
    expect(dialog(modal).style.cssText).not.toContain('translate');
  });
  it('MODA-A02-F09 minimises, maximises and restores', async () => {
    const modal = await open({ maximizable: true, minimizable: true });
    part(modal, 'maximize').click();
    await modal.updateComplete;
    expect(modal.view).toBe('maximized');
    part(modal, 'minimize').click();
    await modal.updateComplete;
    expect(dialog(modal).hasAttribute('data-minimized')).toBe(true);
    part(modal, 'minimize').click();
    expect(modal.view).toBe('normal');
  });
  it('MODA-A02-F11 and F12 control padding and safe areas', async () => {
    const modal = await open({ flush: true, padding: '0' });
    expect(dialog(modal).hasAttribute('data-flush')).toBe(true);
    expect(dialog(modal).hasAttribute('data-safe')).toBe(true);
  });
});
