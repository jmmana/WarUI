import { afterEach, describe, expect, test, vi } from 'vitest';
import { setDevMode } from '../../base/dev-warn.js';
import { registerResultPageLocale } from './result-page-messages.js';
import { createResultPageDriver } from './testing.js';
import './war-result-page.js';
import type { WarResultPage } from './war-result-page.js';

afterEach(() => {
  document.body.replaceChildren();
  setDevMode(false);
});

async function mount(props: Partial<WarResultPage> = {}) {
  const element = document.createElement('war-result-page');
  Object.assign(element, props);
  document.body.append(element);
  await element.updateComplete;
  return element;
}

const q = (element: WarResultPage, selector: string) =>
  element.shadowRoot!.querySelector<HTMLElement>(selector)!;

describe('war-result-page', () => {
  test('presets give status, code and a localized heading', async () => {
    const element = await mount({ preset: '404', locale: 'fr' });
    const driver = createResultPageDriver(element);
    expect(driver.status()).toBe('info');
    expect(driver.code()).toBe('404');
    expect(driver.heading()).toBe('Page introuvable');
    element.preset = '500';
    await element.updateComplete;
    expect(driver.status()).toBe('error');
    expect(q(element, '.message').getAttribute('role')).toBe('alert');
  });

  test('registered locales win', async () => {
    registerResultPageLocale('eo', { details: 'Detaloj' });
    const element = await mount({ locale: 'eo', details: 'x' });
    expect(q(element, '.details-toggle').textContent?.trim()).toBe('Detaloj');
  });

  test('status changes emit the previous status', async () => {
    const element = await mount({ status: 'success' });
    const seen = vi.fn();
    element.addEventListener('war-status-change', (event) => {
      seen((event as CustomEvent<{ previous: string }>).detail.previous);
    });
    element.status = 'error';
    await element.updateComplete;
    expect(seen).toHaveBeenCalledWith('success');
  });

  test('actions generate ids, skip inactive ones and refuse script URLs', async () => {
    const element = await mount({
      actions: [
        { label: 'Retry', payload: 1 },
        { label: 'Wait', loading: true },
        { label: 'Bad', href: ' javascript:alert(1)' },
      ],
    });
    const seen = vi.fn();
    element.addEventListener('war-action', (event) => {
      seen((event as CustomEvent<unknown>).detail);
    });
    expect(await element.triggerAction('action-1')).toBe(true);
    expect(await element.triggerAction(1)).toBe(false);
    expect(seen).toHaveBeenCalledTimes(1);
    expect(seen.mock.calls[0]![0]).toMatchObject({ payload: 1, index: 0 });
    expect(element.shadowRoot!.querySelector('a')).toBeNull();
  });

  test('details disclosure formats objects', async () => {
    const element = await mount({ details: { a: 1 } as unknown as string });
    const driver = createResultPageDriver(element);
    expect(q(element, 'pre').hidden).toBe(true);
    expect(await driver.toggleDetails()).toBe(true);
    expect(q(element, 'pre').textContent).toContain('"a": 1');
    expect(q(element, '.details-toggle').getAttribute('aria-expanded')).toBe(
      'true',
    );
  });

  test('copy reports the clipboard outcome', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });
    const element = await mount({ code: 'REF-1', copyableCode: true });
    expect(await element.copyCode()).toBe(true);
    expect(writeText).toHaveBeenCalledWith('REF-1');
    writeText.mockRejectedValue(new Error('denied'));
    expect(await element.copyCode()).toBe(false);
  });

  test('tolerates bad values and resets', async () => {
    const element = await mount({
      status: 'nope' as 'info',
      actions: [null, 4] as never,
      meta: 'x' as never,
      headingLevel: Number.NaN,
      heading: 'H',
    });
    expect(createResultPageDriver(element).status()).toBe('info');
    expect(q(element, '.heading').getAttribute('aria-level')).toBe('2');
    element.reset();
    await element.updateComplete;
    expect(createResultPageDriver(element).heading()).toBe('');
  });

  test('warns about a missing name in development only', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    await mount();
    expect(warn).not.toHaveBeenCalled();
    setDevMode(true);
    await mount();
    expect(warn).toHaveBeenCalledOnce();
    warn.mockRestore();
  });

  test('releases its watchers when removed', async () => {
    const element = await mount();
    const update = vi.spyOn(element, 'requestUpdate');
    element.remove();
    document.documentElement.lang = 'de';
    await new Promise((resolve) => setTimeout(resolve));
    expect(update).not.toHaveBeenCalled();
    document.documentElement.removeAttribute('lang');
  });
});
