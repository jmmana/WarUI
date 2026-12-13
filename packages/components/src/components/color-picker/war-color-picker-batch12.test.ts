import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-color-picker.js';
import './war-color-picker-state.js';
import './war-color-picker-layout.js';
import './war-color-picker-fields.js';
import './war-color-picker-swatches.js';
import './war-color-picker-a11y.js';
import './war-color-picker-i18n.js';
import './war-color-picker-i18n-names.js';
import './war-color-picker-i18n-ui.js';
import { registerLocale, unregisterLocale } from './war-color-picker-i18n.js';
import { registerColorDictionary } from './war-color-picker-i18n-names.js';
import type { WarColorPicker } from './war-color-picker.js';

async function mount(props: Record<string, unknown> = {}) {
  const el = document.createElement(
    'war-color-picker',
  ) as unknown as WarColorPicker;
  Object.assign(
    el,
    { displayMode: 'inline', panels: ['area', 'hue', 'alpha'] },
    props,
  );
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const q = (el: WarColorPicker, s: string) =>
  el.shadowRoot!.querySelector<HTMLElement>(s);
const input = (el: WarColorPicker, key: string) =>
  q(el, `input[data-f="${key}"]`) as HTMLInputElement | null;
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('WarColorPicker area A09 internationalization', () => {
  it('F01 resolves labels through the catalog and can show keys', async () => {
    const el = await mount({ locale: 'de' });
    expect(el.getMessage('hue')).toBe('Farbton');
    expect(
      q(el, '[data-panel="hue"] [role="slider"]')!.getAttribute('aria-label'),
    ).toBe('Farbton');
    el.showMessageKeys = true;
    expect(el.getMessage('hue')).toBe('hue');
    el.showMessageKeys = false;
    el.catalogs = { de: { hue: 'Ton' } };
    expect(el.getMessage('hue')).toBe('Ton');
  });
  it('F02 falls back, applies strategies and fires missingMessage once', async () => {
    const el = await mount({ locale: 'fr-CA', fallbackLocale: 'de' });
    const seen = vi.fn();
    el.addEventListener('missingMessage', seen);
    el.messages = { hue: 'Nuance' };
    expect(el.getMessage('hue')).toBe('Nuance');
    expect(el.getMessage('unit.rad.word')).toBe('radians');
    expect(el.getMessage('closeTo', { name: 'x' })).toBe('proche de x');
    const odd = 'savedSwatches';
    el.missingMessageStrategy = 'key';
    el.locale = 'xx';
    expect(el.getMessage(odd)).toBe(odd);
    el.getMessage(odd);
    expect(
      seen.mock.calls.filter(
        (c) => (c[0] as CustomEvent<{ key: string }>).detail.key === odd,
      ),
    ).toHaveLength(1);
    el.missingMessageStrategy = 'empty';
    expect(el.getMessage(odd)).toBe('');
  });
  it('F03 localizes channel labels with full accessible names', async () => {
    const el = await mount({
      locale: 'es',
      panels: ['fields'],
      channelLabelStyle: 'short',
    });
    el.model = 'rgb' as never;
    el.requestUpdate();
    await el.updateComplete;
    const r = input(el, 'r');
    if (r) {
      expect(r.getAttribute('aria-label')).toBe('Rojo');
      expect(r.closest('label')!.firstElementChild!.textContent).toBe('R');
      el.channelLabelStyle = 'none';
      await el.updateComplete;
      expect(r.closest('label')!.firstElementChild!.textContent).toBe('');
    }
    expect(el.getMessage('ch.g.full')).toBe('Verde');
  });
  it('F04 formats numbers per locale and keeps a plain number', async () => {
    const de = await mount({ locale: 'de-DE', precision: 2 });
    expect(de.formatNumber(0.75)).toBe('0,75');
    de.useGrouping = true;
    expect(de.formatNumber(12345.5)).toBe('12.345,5');
    const hi = await mount({ locale: 'hi-IN', useGrouping: true });
    expect(hi.formatNumber(1234567)).toBe('12,34,567');
  });
  it('F05 parses locale input by leniency', async () => {
    const el = await mount({ locale: 'fr-FR', numberInputLeniency: 'strict' });
    expect(el.parseLocalizedNumber('0,75')).toBe(0.75);
    expect(el.parseLocalizedNumber('0.75')).toBeUndefined();
    el.numberInputLeniency = 'accept-dot';
    expect(el.parseLocalizedNumber('0.75')).toBe(0.75);
    el.numberInputLeniency = 'any';
    expect(el.parseLocalizedNumber('1.234,5')).toBe(1234.5);
    el.parseNumber = (t) => (t === 'x' ? 7 : undefined);
    expect(el.parseLocalizedNumber('x')).toBe(7);
  });
  it('F05 restores the alpha field and fires invalidInput', async () => {
    const el = await mount({
      locale: 'fr-FR',
      localizedReadout: ['alphaInput'],
      defaultValue: { h: 10, s: 50, v: 50, a: 0.5 },
    });
    await el.updateComplete;
    const field = q(el, 'input[data-i18n-alpha]') as HTMLInputElement;
    const bad = vi.fn();
    el.addEventListener('invalidInput', bad);
    field.value = 'abc';
    field.dispatchEvent(new Event('change'));
    expect(bad).toHaveBeenCalled();
    expect(field.value).toContain('50');
    field.value = '25';
    field.dispatchEvent(new Event('change'));
    expect(el.getColor().a).toBeCloseTo(0.25);
  });
  it('F06 shows percent per locale, fraction mode and parses with or without unit', async () => {
    const tr = await mount({ locale: 'tr' });
    expect(tr.formatPercent(0.75)).toBe('%75');
    const fr = await mount({ locale: 'fr-FR' });
    expect(fr.formatPercent(0.75).replace(/\s/g, '')).toBe('75%');
    fr.showUnits = false;
    expect(fr.formatPercent(0.75)).toBe('75');
    fr.percentDisplay = 'fraction';
    expect(fr.formatPercent(0.75)).toBe('0,75');
    expect(fr.parsePercent('0,5')).toBe(0.5);
    fr.percentDisplay = 'percent';
    expect(fr.parsePercent('50 %')).toBe(0.5);
    expect(fr.parsePercent('50')).toBe(0.5);
  });
  it('F07 converts hue units both ways with localized words', async () => {
    const el = await mount({ locale: 'en', hueUnit: 'deg' });
    expect(el.formatHue(120)).toBe('120°');
    el.hueUnit = 'turn';
    expect(el.formatHue(180)).toBe('0.5 turn');
    expect(el.parseHue('0.25')).toBeCloseTo(90);
    expect(el.parseHue('180°')).toBe(180);
    expect(el.parseHue('3.14159 rad')).toBeCloseTo(180, 1);
    el.hueUnit = 'grad';
    el.degreeStyle = 'word';
    expect(el.formatHue(90)).toBe('100 gradians');
    el.locale = 'de';
    el.hueUnit = 'deg';
    expect(el.formatHue(120)).toBe('120 Grad');
  });
  it('F08 shows localized names in tooltips and the readout', async () => {
    const el = await mount({
      locale: 'fr',
      panels: ['swatches'],
      showColorName: true,
      localizedReadout: ['name'],
      defaultValue: { h: 0, s: 100, v: 100 },
      swatches: [{ color: { h: 0, s: 100, v: 100 } }],
    });
    await el.updateComplete;
    expect(q(el, '[data-i18n]')!.textContent).toContain('rouge');
    expect(q(el, '.sw')!.getAttribute('title')).toBe('rouge');
    el.showCanonicalKeyword = true;
    await el.updateComplete;
    expect(q(el, '.sw')!.getAttribute('title')).toContain('(');
  });
  it('F09 orders, replaces and disables dictionaries', async () => {
    registerColorDictionary({ id: 'brand', names: { Ember: '#ff0000' } });
    const el = await mount({
      locale: 'fr',
      colorDictionaries: ['brand', 'css-fr'],
    });
    const c = { h: 0, s: 100, v: 100 };
    expect(el.getNameFor(c)?.name).toBe('Ember');
    el.colorDictionaries = ['css-fr', 'brand'];
    expect(el.getNameFor(c)?.name).toBe('rouge');
    el.disabledColorDictionaries = ['css-fr'];
    expect(el.getNameFor(c)?.name).toBe('Ember');
    el.disabledColorDictionaries = ['css-fr', 'brand'];
    expect(el.getNameFor(c)).toBeUndefined();
  });
  it('F10 finds the nearest name within the threshold', async () => {
    const el = await mount({ locale: 'fr', nameMatchThreshold: 8 });
    const near = el.getNearestColorName({ h: 2, s: 98, v: 99 });
    expect(near?.name).toBe('rouge');
    expect(near?.exact).toBe(false);
    el.distanceMetric = 'oklab';
    expect(el.getNearestColorName({ h: 2, s: 98, v: 99 })?.name).toBe('rouge');
    el.nameMatchThreshold = 0.01;
    expect(el.getNearestColorName({ h: 2, s: 98, v: 99 })).toBeUndefined();
    el.nameMatchThreshold = 8;
    el.nearestColorName = true;
    el.localizedReadout = ['name'];
    el.defaultValue = { h: 2, s: 98, v: 99 };
    await el.updateComplete;
    expect(q(el, '[data-i18n]')!.textContent).toContain('proche de');
  });
  it('F11 resolves typed names with matching modes and fires nameResolve', async () => {
    const el = await mount({
      locale: 'es',
      acceptColorNames: true,
      nameAutocomplete: true,
    });
    expect(el.resolveColorName('ROJO')?.name).toBe('rojo');
    el.nameMatching = 'exact';
    expect(el.resolveColorName('ROJO')).toBeUndefined();
    el.nameMatching = 'ignore-accents';
    expect(el.resolveColorName('MARRON')?.name).toBe('marrón');
    expect(el.suggestColorNames('ro')).toContain('rojo');
    await el.updateComplete;
    const field = q(el, 'input[data-i18n-name]') as HTMLInputElement;
    const got = vi.fn();
    el.addEventListener('nameResolve', got);
    field.value = 'rojo';
    field.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    expect(
      (got.mock.calls[0]![0] as CustomEvent<{ dictionary: string }>).detail
        .dictionary,
    ).toBe('css-es');
  });
  it('F12 mirrors by dir with the picker override winning and fires directionChange', async () => {
    const box = document.createElement('div');
    box.setAttribute('dir', 'rtl');
    document.body.append(box);
    const el = await mount({ locale: 'ar' });
    box.append(el);
    el.requestUpdate();
    await el.updateComplete;
    expect(el.getAttribute('data-dir')).toBe('rtl');
    const seen = vi.fn();
    el.addEventListener('directionChange', seen);
    el.setAttribute('dir', 'ltr');
    el.requestUpdate();
    await el.updateComplete;
    expect(el.getAttribute('data-dir')).toBe('ltr');
    expect(seen).toHaveBeenCalled();
    el.setAttribute('dir', 'auto');
    el.requestUpdate();
    await el.updateComplete;
    expect(el.getAttribute('data-dir')).toBe('rtl');
  });
  it('F13 mirrors sliders and swaps horizontal arrow keys', async () => {
    const el = await mount({ locale: 'ar', mirrorColorArea: false });
    el.setAttribute('dir', 'rtl');
    el.defaultValue = { h: 100, s: 50, v: 50 };
    el.requestUpdate();
    await el.updateComplete;
    expect(el.getAttribute('data-mirror')).toBe('hue alpha');
    const hue = q(el, '[data-panel="hue"] [role="slider"]')!;
    hue.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'ArrowLeft',
        bubbles: true,
        composed: true,
        cancelable: true,
      }),
    );
    await el.updateComplete;
    expect(el.getColor().h).toBeGreaterThan(100);
    el.mirrorSliders = false;
    el.mirrorColorArea = true;
    el.requestUpdate();
    await el.updateComplete;
    expect(el.getAttribute('data-mirror')).toBe('area');
  });
  it('F14 and F15 isolate values from the RTL layout', async () => {
    const el = await mount({
      locale: 'ar',
      localizedReadout: ['value'],
      readoutFormat: 'rgb',
    });
    el.setAttribute('dir', 'rtl');
    el.requestUpdate();
    await el.updateComplete;
    const bdi = q(el, '[data-i18n] bdi');
    expect(bdi?.getAttribute('dir')).toBe('ltr');
    el.valueDirection = 'auto';
    el.requestUpdate();
    await el.updateComplete;
    expect(q(el, '[data-i18n] bdi')?.getAttribute('dir')).toBe('auto');
    el.isolateValues = false;
    el.requestUpdate();
    await el.updateComplete;
    expect(q(el, '[data-i18n] bdi')).toBeNull();
  });
  it('F16 localizes valuetext from templates and mirrors it', async () => {
    const el = await mount({
      locale: 'ja',
      localizedReadout: ['valuetext'],
      defaultValue: { h: 120, s: 50, v: 50, a: 0.5 },
    });
    await el.updateComplete;
    el.requestUpdate();
    await el.updateComplete;
    expect(q(el, '[data-i18n]')!.textContent).toContain('不透明度50%');
    el.messages = { opacity: '{n}% 不透明' };
    el.requestUpdate();
    await el.updateComplete;
    expect(q(el, '[data-i18n]')!.textContent).toContain('50% 不透明');
  });
  it('F17 switches locale at runtime keeping focus and the value', async () => {
    const el = await mount({ autoDirection: true });
    const hue = q(el, '[data-panel="hue"] [role="slider"]')!;
    hue.focus();
    const changed = vi.fn();
    el.addEventListener('localeChange', changed);
    await el.setLocale('ar');
    await el.updateComplete;
    expect(el.getAttribute('data-dir')).toBe('rtl');
    expect(el.shadowRoot!.activeElement).toBe(
      q(el, '[data-panel="hue"] [role="slider"]'),
    );
    expect(changed).toHaveBeenCalled();
    await el.setLocale('en');
    await el.updateComplete;
    expect(el.getAttribute('data-dir')).toBe('ltr');
  });
  it('F18 shows native digits and accepts them', async () => {
    const el = await mount({ locale: 'fa-IR', numberingSystem: 'arabext' });
    expect(el.formatNumber(123)).toBe('۱۲۳');
    expect(el.parseLocalizedNumber('۱۲۳')).toBe(123);
    el.numberingSystem = 'latn';
    expect(el.formatNumber(123)).toBe('123');
    el.acceptNativeDigits = false;
    el.numberingSystem = undefined;
    expect(el.parseLocalizedNumber('۱۲۳')).toBeUndefined();
  });
  it('F19 picks plural categories per locale', async () => {
    const pl = await mount({ locale: 'pl' });
    const text = (n: number) => pl.getMessage('savedSwatches', { n });
    expect(text(1)).toBe('1 zapisana próbka');
    expect(text(3)).toBe('3 zapisane próbki');
    expect(text(5)).toBe('5 zapisanych próbek');
    const ar = await mount({ locale: 'ar' });
    expect(ar.getMessage('savedSwatches', { n: 0 })).toContain('لا');
    expect(ar.getMessage('savedSwatches', { n: 2 })).toContain('عينتان');
    const en = await mount({ locale: 'en' });
    expect(en.getMessage('savedSwatches', { n: 1 })).toBe('1 saved swatch');
    expect(en.formatMessage('{a, select, x {X} other {O}}', { a: 'x' })).toBe(
      'X',
    );
  });
  it('F20 loads catalogs lazily and keeps fallback on failure', async () => {
    registerLocale('en', {});
    unregisterLocale('pt');
    let fail = false;
    const el = await mount({
      localeLoaders: {
        pt: () =>
          fail
            ? Promise.reject(new Error('offline'))
            : Promise.resolve({ hue: 'Matiz' }),
      },
    });
    const events: string[] = [];
    for (const n of ['localeLoading', 'localeLoad', 'localeError'])
      el.addEventListener(n, () => events.push(n));
    const done = el.setLocale('pt');
    expect(el.localeLoading).toBe(true);
    expect(el.getMessage('hue')).toBe('Hue');
    await done;
    expect(el.getMessage('hue')).toBe('Matiz');
    expect(events).toEqual(['localeLoading', 'localeLoad']);
    unregisterLocale('pt');
    fail = true;
    expect(await el.setLocale('pt')).toBe(false);
    expect(events).toContain('localeError');
    expect(el.getMessage('hue')).toBe('Hue');
    expect(el.localeLoading).toBe(false);
  });
});
