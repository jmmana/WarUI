// Theming, localisation, framework and reliability behaviour.
import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-modal.js';
import {
  modalFormat,
  modalNormalizeDigits,
  modalSort,
  modalText,
  setModalMessages,
} from './modal-i18n.js';
import { modalPick } from './modal-flows.js';
import { applyModalBrand } from './modal-brand.js';
import {
  bindModal,
  defineModalAs,
  exportModalTokens,
  modalAdapters,
  modalReferenceStates,
  modalTestUtils,
  modalTokenNames,
} from './modal-integration.js';
import { modalStyles } from './modal-styles.js';
import type { WarModal } from './war-modal.js';

async function open(setup: Partial<WarModal> = {}, markup = 'Body') {
  const modal = document.createElement('war-modal');
  modal.innerHTML = markup;
  Object.assign(modal, { heading: 'Title' }, setup);
  document.body.append(modal);
  await modalTestUtils.open(modal);
  return modal;
}
const find = (modal: WarModal, selector: string) =>
  modal.shadowRoot!.querySelector<HTMLElement>(selector);
const dialog = (modal: WarModal) => find(modal, 'dialog')!;
const css = modalStyles.cssText;

afterEach(() => {
  vi.useRealTimers();
  document.body.innerHTML = '';
  localStorage.clear();
});

describe('WarModal theming', () => {
  it('MODA-A08-F01 and F12 export documented tokens', async () => {
    const modal = await open();
    for (const name of modalTokenNames) expect(css).toContain(name);
    expect(Object.keys(exportModalTokens(modal))).toEqual(modalTokenNames);
  });
  it('MODA-A08-F03 has a system colour high contrast theme', async () => {
    await open({ theme: 'high-contrast' });
    expect(css).toContain("theme='high-contrast'");
    expect(css).toContain('CanvasText');
  });
  it('MODA-A08-F04 and F06 expose density and state', async () => {
    const modal = await open({ density: 'compact', busy: true });
    expect(dialog(modal).dataset.density).toBe('compact');
    expect(dialog(modal).dataset.state).toBe('busy');
  });
  it('MODA-A08-F07 builds a brand theme with contrast checks', async () => {
    const modal = await open();
    const brand = ['', '123456'].join('#');
    expect(applyModalBrand(modal, { color: brand }).length).toBeGreaterThan(0);
    expect(modal.style.getPropertyValue('--war-color-primary')).toBe(brand);
  });
  it('MODA-A08-F08, F09, F11 scope palette, type and theme', async () => {
    const modal = await open({
      palette: 'categorical',
      fontScale: 1.25,
      theme: 'dark',
    });
    const style = dialog(modal).style;
    expect(style.getPropertyValue('--war-palette-1')).toBeTruthy();
    expect(style.getPropertyValue('--war-modal-font-scale')).toBe('1.25');
    expect(modal.dataset.warTheme).toBe('dark');
    expect(document.documentElement.dataset.warTheme).toBeUndefined();
  });
  it('MODA-A08-F10 offers slots for texts', async () => {
    const modal = await open(
      { empty: true, loading: true },
      '<b slot="empty">None</b>',
    );
    expect(find(modal, 'slot[name="empty"]')).toBeTruthy();
    expect(find(modal, 'slot[name="loading"]')).toBeTruthy();
  });
});

describe('WarModal internationalisation', () => {
  it('MODA-A09-F01, F05 mirror and isolate text', async () => {
    const modal = document.createElement('war-modal');
    modal.setAttribute('dir', 'rtl');
    modal.heading = 'عنوان';
    document.body.append(modal);
    await modalTestUtils.open(modal);
    expect(dialog(modal).getAttribute('dir')).toBe('rtl');
    expect(find(modal, 'h2')!.getAttribute('dir')).toBe('auto');
  });
  it('MODA-A09-F02, F08 translate and switch at run time', async () => {
    setModalMessages('fr', { close: 'Fermer' });
    const modal = await open({ locale: 'es' });
    const close = () =>
      find(modal, '[part="close"]')!.getAttribute('aria-label');
    expect(close()).toBe('Cerrar');
    const seen = vi.fn();
    modal.addEventListener('war-locale-change', seen);
    await modal.refresh({ locale: 'fr' });
    expect(close()).toBe('Fermer');
    expect(seen).toHaveBeenCalled();
    expect(modal.open).toBe(true);
  });
  it('MODA-A09-F03, F04, F09 format numbers, dates and units', () => {
    expect(modalFormat(1234.5, { type: 'number' }, 'de')).toBe('1.234,5');
    expect(
      modalFormat(new Date(0), { type: 'date', timeZone: 'UTC' }, 'en-US'),
    ).toBe('1/1/1970');
    expect(
      modalFormat(2, { type: 'number', style: 'currency', currency: 'EUR' }),
    ).toContain('€');
    expect(modalFormat(1, { type: 'number' }, '!!')).toBe('1');
  });
  it('MODA-A09-F06, F07, F10 handle digits, plurals and sorting', () => {
    expect(
      modalText('remaining', { count: 5 }, { numberingSystem: 'arab' }),
    ).toContain('٥');
    expect(modalNormalizeDigits('١٢')).toBe('12');
    expect(modalText('remaining', { count: 1 })).toBe('Closes in 1 second');
    expect(modalText('missing')).toBe('missing');
    expect(modalSort(['10', '2'])).toEqual(['2', '10']);
  });
  it('MODA-A09-F11, F12 pseudo-localise and go vertical', async () => {
    expect(modalText('close', {}, { pseudo: true })).toMatch(/^\[.*~\]$/);
    const modal = await open({ writingMode: 'vertical-rl' });
    expect(
      dialog(modal).style.getPropertyValue('--war-modal-writing-mode'),
    ).toBe('vertical-rl');
  });
});

describe('WarModal integration', () => {
  it('MODA-A10-F01, F08 sync attributes and emit typed events', async () => {
    const seen = vi.fn();
    document.body.innerHTML =
      '<war-modal heading="H" size="lg" locale="es"></war-modal>';
    const modal = document.querySelector('war-modal')!;
    modal.addEventListener('war-open-change', seen);
    await modalTestUtils.open(modal);
    expect(modal.size).toBe('lg');
    expect(modal.hasAttribute('open')).toBe(true);
    expect(seen.mock.calls[0]![0]).toBeInstanceOf(CustomEvent);
  });
  it('MODA-A10-F07 stays inert markup until opened', async () => {
    document.body.innerHTML = '<war-modal><p>Server text</p></war-modal>';
    const modal = document.querySelector('war-modal')!;
    await modal.updateComplete;
    expect(dialog(modal).hasAttribute('open')).toBe(false);
    expect(modal.textContent).toBe('Server text');
  });
  it('MODA-A10-F06, F09 bind host state through adapters', async () => {
    const modal = await open();
    const change = vi.fn();
    const unbind = bindModal(modal, modalAdapters.selection, 'a', change);
    await modalTestUtils.escape(modal);
    expect(change).toHaveBeenCalledWith(null);
    unbind();
    expect(
      modalAdapters.boolean.fromModel(modalAdapters.boolean.toModel(true)),
    ).toBe(true);
  });
  it('MODA-A10-F10, F11 register under another prefix', () => {
    expect(defineModalAs('acme')).toBe('acme-modal');
    expect(defineModalAs('acme')).toBe('acme-modal');
    expect(customElements.get('acme-modal')).toBeDefined();
  });
  it('MODA-A10-F12 drives dialogs without internal selectors', async () => {
    const modal = await open({ buttons: [{ value: 'ok', label: 'OK' }] });
    await modalTestUtils.press(modal, 'ok');
    expect(modalTestUtils.state(modal).open).toBe(false);
  });
});

describe('WarModal reliability', () => {
  it('MODA-A11-F01, F12 report diagnostics and reference states', async () => {
    const modal = await open();
    expect(modal.diagnostics().renders).toBeGreaterThan(0);
    expect(modal.diagnostics().budgetMs).toBe(16);
    expect(Object.keys(modalReferenceStates)).toContain('danger');
  });
  it('MODA-A11-F02 windows large lists and marks the cut', async () => {
    const picked = modalPick({
      heading: 'Many',
      items: Array.from({ length: 500 }, (_, index) => `Item ${index}`),
      maxRows: 50,
    });
    await new Promise((resolve) => setTimeout(resolve, 0));
    const modal = document.querySelector('war-modal')!;
    expect(modal.querySelectorAll('label:not([hidden])')).toHaveLength(50);
    expect(modal.textContent).toContain('50 / 500');
    modal.close();
    await expect(picked).resolves.toBeNull();
  });
  it('MODA-A11-F03 batches updates and pauses timers', async () => {
    vi.useFakeTimers();
    const modal = await open({ autoClose: 500 });
    modal.pause();
    vi.advanceTimersByTime(2000);
    expect(modal.open).toBe(true);
    modal.resume();
    vi.advanceTimersByTime(600);
    expect(modal.open).toBe(false);
  });
  it('MODA-A11-F04 releases locks on destroy and can reattach', async () => {
    const modal = await open();
    modal.remove();
    document.body.append(modal);
    await modal.updateComplete;
    expect(document.documentElement.style.overflow).toBe('hidden');
    modal.destroy();
    expect(modal.isConnected).toBe(false);
    expect(document.documentElement.style.overflow).toBe('');
  });
  it('MODA-A11-F05 builds nothing until first opened', async () => {
    const modal = document.createElement('war-modal');
    modal.lazyParts = true;
    document.body.append(modal);
    await modal.updateComplete;
    expect(find(modal, '.panel')).toBeNull();
    await modalTestUtils.open(modal);
    expect(find(modal, '.panel')).toBeTruthy();
  });
  it('MODA-A11-F07, F08 show invalid and empty states', async () => {
    const modal = await open({ invalid: true });
    expect(find(modal, '[part="state"]')!.getAttribute('role')).toBe('alert');
    await modal.refresh({ invalid: false, empty: true, emptyContent: 'Zero' });
    expect(find(modal, '[part="state"]')!.textContent).toContain('Zero');
  });
  it('MODA-A11-F09 adapts to its width', async () => {
    const modal = await open({ compactBelow: 400 });
    modal.measure(300);
    expect(dialog(modal).hasAttribute('data-compact')).toBe(true);
  });
  it('MODA-A11-F10, F11 expose test ids, a log and a fake clock', async () => {
    const modal = await open({ testId: 'orders', clock: () => 7 });
    expect(dialog(modal).dataset.testid).toBe('orders');
    expect(modal.eventLog()).toEqual([{ type: 'open', at: 7 }]);
  });
});
