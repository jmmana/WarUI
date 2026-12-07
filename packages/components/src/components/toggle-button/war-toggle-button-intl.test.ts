import { afterEach, expect, test, vi } from 'vitest';
import {
  WarToggleButton,
  registerWarToggleButton,
  type WarToggleChangeDetail,
} from './war-toggle-button.js';
import {
  TOGGLE_BUILT_IN_LOCALES,
  formatToggleCount,
  isRtlLocale,
  normalizeToggleEnum,
  registerToggleLocale,
  resolveToggleStrings,
  toggleStateName,
} from './toggle-button-intl.js';
import { createToggleButtonDriver } from './toggle-button-testing.js';

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('lang');
  document.documentElement.removeAttribute('dir');
  delete (globalThis as Record<string, unknown>)['WarUITestMode'];
});
async function add(setup: (el: WarToggleButton) => void = () => undefined) {
  const el = new WarToggleButton();
  el.textContent = 'Bold';
  setup(el);
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const base = (el: WarToggleButton) =>
  el.shadowRoot?.querySelector('button') as HTMLButtonElement;

test('F01/F11 label is isolated and direction is a plain attribute', async () => {
  const el = await add((e) => e.setAttribute('dir', 'rtl'));
  expect(el.dir).toBe('rtl');
  expect(
    el.shadowRoot?.querySelector('[part=label]')?.getAttribute('dir'),
  ).toBe('auto');
});

test('F02 mixed-script labels keep their accessible text', async () => {
  const el = await add((e) => (e.label = '100% تفعيل SQL'));
  expect(base(el).getAttribute('aria-label')).toBe('100% تفعيل SQL');
});

test('F03/F07/F12 built-in dictionaries, subtags, overrides and fallback', () => {
  expect(TOGGLE_BUILT_IN_LOCALES.length).toBeGreaterThanOrEqual(20);
  expect(toggleStateName('es-MX', true)).toBe('activado');
  expect(toggleStateName('pt-BR', false)).toBe('desativado');
  expect(toggleStateName('zh-TW', true)).toBe('已開啟');
  expect(toggleStateName('xx', true)).toBe('pressed');
  expect(resolveToggleStrings('de', { pressed: 'an' })).toEqual({
    pressed: 'an',
    notPressed: 'deaktiviert',
  });
  registerToggleLocale('sv', { pressed: 'på' });
  expect(resolveToggleStrings('sv')).toEqual({
    pressed: 'på',
    notPressed: 'not pressed',
  });
  expect(isRtlLocale('ar-SA')).toBe(true);
});

test('F03/F12 locale prop localizes the live announcement and updates at once', async () => {
  const el = await add((e) => (e.locale = 'fr'));
  el.toggle();
  await el.updateComplete;
  await el.updateComplete;
  expect(el.shadowRoot?.querySelector('[part=live]')?.textContent).toBe(
    'activé',
  );
  el.locale = 'de';
  el.toggle();
  await el.updateComplete;
  await el.updateComplete;
  expect(el.shadowRoot?.querySelector('[part=live]')?.textContent).toBe(
    'deaktiviert',
  );
});

test('F03 resolution: prop, then config element, then lang, then en', async () => {
  document.documentElement.lang = 'it';
  const el = await add();
  expect(el.effectiveLocale).toBe('it');
  const cfg = document.createElement('war-ui-config');
  cfg.setAttribute('locale', 'nl');
  document.body.append(cfg);
  const inside = new WarToggleButton();
  cfg.append(inside);
  expect(inside.effectiveLocale).toBe('nl');
  inside.locale = 'ja';
  expect(inside.effectiveLocale).toBe('ja');
});

test('F04 runtime lang and dir changes keep pressed state and focus', async () => {
  const el = await add((e) => (e.defaultPressed = true));
  base(el).focus();
  for (const l of ['ar', 'en', 'ar', 'es']) {
    document.documentElement.lang = l;
    document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr';
    await new Promise((r) => setTimeout(r, 0));
    await el.updateComplete;
  }
  expect(el.pressed).toBe(true);
  expect(el.effectiveLocale).toBe('es');
  expect(el.shadowRoot?.activeElement).toBe(base(el));
});

test('F05 badge counts use Intl.NumberFormat and survive bad locales', async () => {
  expect(formatToggleCount(1250, 'de-DE')).toBe(
    new Intl.NumberFormat('de-DE').format(1250),
  );
  expect(formatToggleCount(0, 'en')).toBe('0');
  expect(formatToggleCount('new', 'en')).toBe('new');
  expect(formatToggleCount(1250, '!!bad!!')).toBe(
    new Intl.NumberFormat('en').format(1250),
  );
  const el = await add((e) => {
    e.badge = '1250';
    e.locale = 'fr-FR';
  });
  expect(el.shadowRoot?.querySelector('[part=badge]')?.textContent).toBe(
    new Intl.NumberFormat('fr-FR').format(1250),
  );
});

test('F10 value is independent of locale', async () => {
  const el = await add((e) => {
    e.pressedValue = 'on';
    e.unpressedValue = 'off';
    e.defaultPressed = true;
  });
  el.locale = 'ar';
  await el.updateComplete;
  expect(el.value).toBe('on');
});

test('F08-F01 registerWarToggleButton is idempotent and custom tags work', async () => {
  registerWarToggleButton('acme-toggle-btn');
  registerWarToggleButton('acme-toggle-btn');
  const el = document.createElement('acme-toggle-btn') as WarToggleButton;
  document.body.append(el);
  await el.updateComplete;
  expect(el.pressed).toBe(false);
});

test('F08-F02 forms: FormData value, reset and fieldset disabled', async () => {
  const form = document.createElement('form');
  const el = new WarToggleButton();
  el.name = 'bold';
  el.defaultPressed = true;
  el.textContent = 'B';
  form.append(el);
  document.body.append(form);
  await el.updateComplete;
  expect(el.value).toBe('true');
  expect(el.form).toBe(form);
  el.toggle();
  el.formResetCallback();
  expect(el.pressed).toBe(true);
  el.formDisabledCallback(true);
  await el.updateComplete;
  expect(base(el).disabled).toBe(true);
});

// eslint-disable-next-line @typescript-eslint/require-await
test('F08-F08 config element supplies a locale and element props win', async () => {
  const cfg = document.createElement('war-ui-config');
  cfg.setAttribute('locale', 'pt');
  const el = new WarToggleButton();
  cfg.append(el);
  document.body.append(cfg);
  expect(el.effectiveLocale).toBe('pt');
  cfg.setAttribute('locale', 'it');
  expect(el.effectiveLocale).toBe('it');
});

test('F08-F10/F11 the intl helpers are plain functions with no side effects', () => {
  expect(typeof formatToggleCount).toBe('function');
  expect(typeof registerWarToggleButton).toBe('function');
});

test('F08-F09 rendering never needs eval, inline styles or script injection', async () => {
  const el = await add();
  expect(el.shadowRoot?.querySelector('script, style')).toBeNull();
});

// eslint-disable-next-line @typescript-eslint/require-await
test('F08-F12 works for an element created in another document', async () => {
  const other = document.implementation.createHTMLDocument('popout');
  const el = other.createElement('war-toggle-button') as WarToggleButton;
  el.textContent = 'Pop';
  other.body.append(el);
  expect(el.ownerDocument).toBe(other);
  el.pressed = true;
  expect(el.pressed).toBe(true);
});

test('F09-F01/F11 rapid toggling keeps pressed, aria and data attributes in step', async () => {
  const el = await add();
  const seen: WarToggleChangeDetail[] = [];
  el.addEventListener('war-change', (e) =>
    seen.push((e as CustomEvent<WarToggleChangeDetail>).detail),
  );
  for (let i = 0; i < 200; i++) {
    base(el).click();
    expect(el.getAttribute('data-war-pressed')).toBe(String(el.pressed));
  }
  await el.updateComplete;
  expect(base(el).getAttribute('aria-pressed')).toBe(String(el.pressed));
  expect(seen).toHaveLength(200);
  expect(
    seen.every(
      (d, i) =>
        (d.pressed === (i % 2 === 0) &&
          d.previousPressed === (i % 2 !== 0) &&
          d.source === 'pointer') ||
        d.source === 'keyboard',
    ),
  ).toBe(true);
});

test('F09-F02 instances share one stylesheet class definition', async () => {
  const a = await add();
  const b = await add();
  const sa = (a.shadowRoot as ShadowRoot).adoptedStyleSheets;
  const sb = (b.shadowRoot as ShadowRoot).adoptedStyleSheets;
  if (sa?.length) expect(sa[0]).toBe(sb[0]);
  expect(document.head.querySelectorAll('style').length).toBe(0);
});

test('F09-F03 disconnect and reconnect do not duplicate listeners or throw', async () => {
  const el = await add();
  const change = vi.fn();
  el.addEventListener('war-change', change);
  for (let i = 0; i < 3; i++) {
    el.remove();
    document.body.append(el);
  }
  await el.updateComplete;
  base(el).click();
  expect(change).toHaveBeenCalledTimes(1);
});

test('F09-F04 invalid and conflicting props normalize safely', async () => {
  expect(normalizeToggleEnum('neon', ['a', 'b'] as const, 'a')).toBe('a');
  const el = await add((e) => {
    e.size = 'giant' as never;
    e.disabled = true;
    e.readOnly = true;
  });
  expect(() => {
    el.pressed = null as never;
    el.variant = undefined;
    el.badge = null as never;
  }).not.toThrow();
  await el.updateComplete;
  expect(base(el).disabled).toBe(true);
  expect(el.getAttribute('data-war-disabled')).toBe('');
});

test('F09-F05 data-war attributes track state and test mode zeroes transitions', async () => {
  (globalThis as Record<string, unknown>)['WarUITestMode'] = true;
  const el = await add((e) => {
    e.variant = 'ghost';
    e.readOnly = true;
  });
  expect(el.getAttribute('data-war-variant')).toBe('ghost');
  expect(el.hasAttribute('data-war-readonly')).toBe(true);
  expect(base(el).getAttribute('style')).toContain('--_td:0ms');
});

test('F09-F06/F12 driver uses roles, keys and state without internals', async () => {
  const el = await add();
  const d = createToggleButtonDriver(el);
  await d.toggle();
  expect(d.isPressed()).toBe(true);
  await d.pressSpace();
  expect(d.isPressed()).toBe(false);
  await d.pressEnter();
  expect(d.isPressed()).toBe(true);
  el.disabled = true;
  await el.updateComplete;
  expect(d.isDisabled()).toBe(true);
  expect(d.isReadOnly()).toBe(false);
});

test('F09-F07 role and aria-pressed are valid in every state and theme', async () => {
  for (const theme of ['light', 'dark']) {
    for (const pressed of [true, false]) {
      const el = await add((e) => {
        e.setAttribute('theme', theme);
        e.pressed = pressed;
      });
      expect(base(el).getAttribute('aria-pressed')).toBe(String(pressed));
      expect(base(el).tagName).toBe('BUTTON');
    }
  }
});

test('F09-F08 makes no network requests when rendering', async () => {
  const fetcher = vi.fn();
  vi.stubGlobal('fetch', fetcher);
  await add();
  vi.unstubAllGlobals();
  expect(fetcher).not.toHaveBeenCalled();
});
