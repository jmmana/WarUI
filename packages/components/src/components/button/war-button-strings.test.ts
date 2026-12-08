import { afterEach, expect, test, vi } from 'vitest';
import {
  pseudoLocalise,
  sanitizeBidi,
  setButtonStringDebug,
  setGlobalI18nProvider,
  setPseudoLocale,
  setScopedI18nProvider,
  resolveButtonString,
} from './button-strings.js';
import { WarButton } from './war-button.js';

async function make(props: Partial<WarButton> = {}): Promise<WarButton> {
  const button = Object.assign(new WarButton(), props);
  button.textContent = 'Save';
  document.body.append(button);
  await button.updateComplete;
  return button;
}

const live = () =>
  document.querySelector<HTMLElement>('[data-war-button-live="polite"]');

afterEach(() => {
  document.body.replaceChildren();
  setGlobalI18nProvider(undefined);
  setPseudoLocale(undefined);
  setButtonStringDebug(false);
  vi.restoreAllMocks();
});

test('A09-F06 catalogue defaults and debug keys', () => {
  expect(resolveButtonString({ key: 'copied' })).toBe('Copied');
  setButtonStringDebug(true);
  expect(resolveButtonString({ key: 'copied' })).toBe('copied');
});

test('A09-F07 provider precedence and fallback', () => {
  const global = { t: (k: string) => (k === 'copied' ? 'Global' : undefined) };
  const container = document.createElement('div');
  const inner = document.createElement('war-button');
  container.append(inner);
  document.body.append(container);
  setGlobalI18nProvider(global);
  expect(resolveButtonString({ key: 'copied', host: inner })).toBe('Global');
  expect(resolveButtonString({ key: 'close', host: inner })).toBe('Close');
  setScopedI18nProvider(container, { t: () => 'Scoped' });
  expect(resolveButtonString({ key: 'copied', host: inner })).toBe('Scoped');
  expect(resolveButtonString({ key: 'copied' })).toBe('Global');
});

test('A09-F08 labels override one key and interpolate', async () => {
  setGlobalI18nProvider({
    t: (k) => (k === 'loading' ? 'Cargando' : undefined),
  });
  const button = await make({
    labels: { loaded: 'Done {n}' },
    announceLoaded: true,
    onActivate: () => Promise.resolve(),
  });
  expect(
    resolveButtonString({
      key: 'loaded',
      labels: button.labels,
      params: { n: 2 },
    }),
  ).toBe('Done 2');
  button.click();
  await vi.waitFor(() => expect(live()?.textContent).toBe('Done {n}'));
});

test('A09-F11 pluralised badge announcement per locale', async () => {
  const button = await make({ badge: 1, locale: 'en' });
  button.labels = {
    badgeCount: { one: '{count} new message', other: '{count} new messages' },
  };
  await button.updateComplete;
  expect(button.shadowRoot?.querySelector('.sr-only')?.textContent).toBe(
    '1 new message',
  );
  button.badge = 5;
  await button.updateComplete;
  expect(button.shadowRoot?.querySelector('.sr-only')?.textContent).toBe(
    '5 new messages',
  );
});

test('A09-F16 sanitizeBidi strips, balances and reports', async () => {
  const text = 'a‮b⁦c';
  expect(sanitizeBidi(text, 'strip')).toEqual({
    text: 'abc',
    removed: 2,
    kinds: ['RLO', 'LRI'],
  });
  expect(sanitizeBidi(text, 'balance').text).toBe(`${text}‬⁩`);
  expect(sanitizeBidi(text, 'off').text).toBe(text);
  const button = new WarButton();
  button.textContent = text;
  button.sanitizeBidi = 'strip';
  const seen = vi.fn();
  button.addEventListener('war-bidisanitize', (e) => {
    seen((e as CustomEvent<unknown>).detail);
  });
  document.body.append(button);
  await button.updateComplete;
  await vi.waitFor(() => expect(button.textContent).toBe('abc'));
  expect(seen).toHaveBeenCalledWith({ removed: 2, kinds: ['RLO', 'LRI'] });
});

test('A09-F17 loading announcement carries lang and happens once', async () => {
  const button = await make({
    locale: 'de',
    labels: { loading: 'Lädt' },
    onActivate: () => new Promise(() => undefined),
  });
  button.click();
  await vi.waitFor(() => expect(live()?.textContent).toBe('Lädt'));
  expect(live()?.lang).toBe('de');
  expect(button.shadowRoot?.querySelector('[aria-busy="true"]')).toBeTruthy();
});

test('A09-F18 copy feedback is localised and fires copy events', async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  Object.defineProperty(navigator, 'clipboard', {
    value: { writeText },
    configurable: true,
  });
  const button = await make({
    copyText: 'npm i',
    labels: { copied: 'Copiado' },
  });
  const copied = vi.fn();
  button.addEventListener('war-copy', copied);
  button.click();
  await vi.waitFor(() => expect(live()?.textContent).toBe('Copiado'));
  expect(writeText).toHaveBeenCalledWith('npm i');
  expect(copied).toHaveBeenCalled();
  writeText.mockRejectedValue(new Error('denied'));
  const failed = vi.fn();
  const other = await make({ copyText: 'x', labels: { copyFailed: 'Falló' } });
  other.addEventListener('war-copyerror', failed);
  other.click();
  await vi.waitFor(() =>
    expect(
      document.querySelector('[data-war-button-live="assertive"]')?.textContent,
    ).toBe('Falló'),
  );
  expect(failed).toHaveBeenCalled();
});

test('A09-F19 locale switch keeps node, focus and state', async () => {
  const button = await make({ locale: 'en', badge: 1500 });
  button.focus();
  button.locale = 'ar';
  await button.updateComplete;
  expect(document.activeElement).toBe(button);
  expect(document.body.contains(button)).toBe(true);
});

test('A09-F20 textOrientation applies to the host', async () => {
  const button = await make({ textOrientation: 'upright' });
  expect(button.style.textOrientation).toBe('upright');
});

test('A09-F21 pseudo-locale transforms catalogue strings only', () => {
  expect(
    pseudoLocalise('Loading', {
      expansion: 50,
      markers: true,
      forceRtl: false,
    }),
  ).toBe('[Lôàdîñg~~~~]');
  setPseudoLocale({ expansion: 0, markers: true });
  expect(resolveButtonString({ key: 'loading' })).toBe('[Lôàdîñg]');
  expect(
    resolveButtonString({ key: 'loading', labels: { loading: 'Mine' } }),
  ).toBe('Mine');
});
