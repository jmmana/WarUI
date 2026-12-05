import { afterEach, expect, test, vi } from 'vitest';
import { WarSpinner } from './war-spinner.js';
import { localeWatcherCount } from '../../base/locale-watch.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import {
  SPINNER_DICTIONARIES,
  createFormatter,
  interpolate,
  resolveStrings,
} from './spinner-i18n.js';

async function add(
  attributes: Record<string, string> = {},
  props: Partial<Pick<WarSpinner, 'i18n' | 'formatOptions'>> = {},
  parent: Element = document.body,
): Promise<WarSpinner> {
  const spinner = new WarSpinner();
  for (const [name, value] of Object.entries(attributes))
    spinner.setAttribute(name, value);
  Object.assign(spinner, props);
  parent.append(spinner);
  await spinner.updateComplete;
  return spinner;
}

const settle = (): Promise<void> => new Promise((done) => setTimeout(done, 0));

const sheets = (Array.isArray(WarSpinner.styles)
  ? WarSpinner.styles
  : [WarSpinner.styles]) as unknown as { cssText: string }[];
const css = sheets.map((sheet) => sheet.cssText).join('\n');

const text = (spinner: WarSpinner, selector: string): string =>
  spinner.shadowRoot?.querySelector(selector)?.textContent?.trim() ?? '';

afterEach(() => {
  vi.useRealTimers();
  WarUIConfig.reset();
  document.documentElement.removeAttribute('lang');
  document.documentElement.removeAttribute('dir');
  document.body.replaceChildren();
});

// SPIN-A07-F01 RTL logical placement mirroring
test('spinner styles use logical properties only', () => {
  expect(css).not.toMatch(/(?:margin|padding|border)-(?:left|right)/);
  expect(css).not.toMatch(/(?:^|[\s;{])(?:left|right)\s*:/);
  expect(css).not.toMatch(/text-align:\s*(?:left|right)/);
  expect(css).toContain('row-reverse');
});

test('start and end placements are plain flex rows that follow the direction', async () => {
  const start = await add({ 'label-placement': 'start', dir: 'rtl' });
  const end = await add({ 'label-placement': 'end', dir: 'rtl' });
  expect(start.shadowRoot?.querySelector('.unit')?.classList.contains('start')).toBe(true);
  expect(end.shadowRoot?.querySelector('.unit')?.classList.contains('end')).toBe(true);
  expect(start.resolvedDirection).toBe('rtl');
});

test('dir="auto" takes the direction of the locale script and sets it on the unit', async () => {
  const arabic = await add({ dir: 'auto', locale: 'ar-SA' });
  expect(arabic.resolvedDirection).toBe('rtl');
  expect(arabic.shadowRoot?.querySelector('.unit')?.getAttribute('dir')).toBe('rtl');
  const english = await add({ dir: 'auto', locale: 'en' });
  expect(english.shadowRoot?.querySelector('.unit')?.getAttribute('dir')).toBe('ltr');
  const plain = await add({ locale: 'ar' });
  expect(plain.shadowRoot?.querySelector('.unit')?.hasAttribute('dir')).toBe(false);
});

test('an rtl spinner inside an ltr page and the reverse resolve on their own', async () => {
  document.documentElement.dir = 'ltr';
  const rtl = await add({ dir: 'rtl' });
  expect(rtl.resolvedDirection).toBe('rtl');
  const box = document.createElement('div');
  box.dir = 'rtl';
  document.body.append(box);
  const inherited = await add({}, {}, box);
  expect(inherited.resolvedDirection).toBe('rtl');
  const nested = await add({ dir: 'ltr' }, {}, box);
  expect(nested.resolvedDirection).toBe('ltr');
});

test('a cancel button next to a label keeps the label before the actions in rtl', async () => {
  const spinner = await add({
    cancelable: '',
    dir: 'rtl',
    label: 'جاري التحميل',
    'label-placement': 'end',
  });
  const unit = spinner.shadowRoot?.querySelector('.unit');
  const parts = [...(unit?.children ?? [])].map((child) => child.getAttribute('part'));
  const hasPart = (name: string): number =>
    parts.findIndex((part) => (part?.split(/\s+/) ?? []).includes(name));
  expect(hasPart('label')).toBeLessThan(hasPart('cancel'));
});

// SPIN-A07-F02 built-in localized strings
test('the locale comes from locale, i18n, config, the lang ancestor, then en', async () => {
  document.documentElement.lang = 'de';
  const spinner = await add();
  expect(spinner.resolvedLocale).toBe('de');
  expect(spinner.getAttribute('aria-label')).toBeNull();
  expect(text(spinner, '.sr-only')).toBe(SPINNER_DICTIONARIES.de?.loadingLabel);
  WarUIConfig.set({ locale: 'fr' });
  await settle();
  expect(spinner.resolvedLocale).toBe('fr');
  spinner.i18n = { locale: 'es' };
  await spinner.updateComplete;
  expect(spinner.resolvedLocale).toBe('es');
  spinner.locale = 'ja';
  await spinner.updateComplete;
  expect(spinner.resolvedLocale).toBe('ja');
  expect(text(spinner, '.sr-only')).toBe('読み込み中');
});

test('the locale falls back to en and unknown tags are skipped', async () => {
  expect((await add()).resolvedLocale).toBe('en');
  expect((await add({ locale: 'not a locale!!' })).resolvedLocale).toBe('en');
  document.documentElement.lang = 'fr';
  expect((await add({ locale: '###' })).resolvedLocale).toBe('fr');
});

test('determinate valuetext is localized with the formatted value', async () => {
  const spinner = await add({ determinate: '', value: '65', locale: 'es' });
  const percent = new Intl.NumberFormat('es', { style: 'percent' }).format(0.65);
  expect(spinner.getAttribute('aria-valuetext')).toBe(`${percent} completado`);
  expect(spinner.getAttribute('aria-valuenow')).toBe('65');
  expect(spinner.getAttribute('aria-label')).toBe('Progreso');
  const english = await add({ determinate: '', value: '65' });
  expect(english.getAttribute('aria-valuetext')).toBe('65%');
});

test('regional tags use the base dictionary', () => {
  expect(resolveStrings('es-MX').loadingLabel).toBe(SPINNER_DICTIONARIES.es?.loadingLabel);
  expect(resolveStrings('fr-CA').cancelLabel).toBe('Annuler');
  expect(resolveStrings('pt-BR').loadingLabel).toBe('Loading');
});

test('placeholders are interpolated and unknown ones stay', () => {
  expect(interpolate('{value} done {x}', { value: '65%' })).toBe('65% done {x}');
});

test('a partial i18n object keeps the other strings', async () => {
  const spinner = await add(
    { determinate: '', value: '10', locale: 'es', cancelable: '' },
    { i18n: { progressValueText: 'Avance: {value}' } },
  );
  expect(spinner.getAttribute('aria-valuetext')).toMatch(/^Avance: /);
  expect(spinner.getAttribute('aria-label')).toBe('Progreso');
  expect(text(spinner, '.cancel')).toBe('Cancelar');
});

test('English defaults of label, cancel and completion text are localized, custom text is not', async () => {
  const spinner = await add({ locale: 'fr', cancelable: '', label: 'Envoi' });
  expect(text(spinner, '.cancel')).toBe('Annuler');
  expect(spinner.strings.completedLabel).toBe('Terminé');
  expect(text(spinner, '.sr-only')).toBe('Envoi');
  const custom = await add({ locale: 'fr', cancelable: '', 'cancel-label': 'Stop' });
  expect(text(custom, '.cancel')).toBe('Stop');
});

test('every built-in dictionary defines every key', () => {
  const keys = Object.keys(SPINNER_DICTIONARIES.en ?? {}).sort();
  for (const language of ['es', 'fr', 'de', 'ar', 'ja'])
    expect(Object.keys(SPINNER_DICTIONARIES[language] ?? {}).sort()).toEqual(keys);
});

// SPIN-A07-F03 locale-aware numbers
test('readouts and valuetext use Intl.NumberFormat for the locale', async () => {
  for (const locale of ['en-US', 'fr-FR', 'de-DE', 'ar-SA']) {
    const spinner = await add({
      determinate: '',
      value: '65',
      'show-value': '',
      locale,
    });
    const expected = new Intl.NumberFormat(locale, { style: 'percent' }).format(0.65);
    expect(text(spinner, '.value')).toBe(expected);
    expect(spinner.getAttribute('aria-valuetext')).toContain(expected);
  }
});

test('visible readouts use tabular numerals', () => {
  expect(css).toMatch(/\.value\s*\{[^}]*font-variant-numeric:\s*tabular-nums/);
  expect(css).toMatch(/\.label\s*\{[^}]*font-variant-numeric:\s*tabular-nums/);
});

test('an unknown locale tag falls back and fractions are rounded', async () => {
  const unknown = await add({ determinate: '', value: '33.3', locale: 'zz-ZZ' });
  expect(unknown.getAttribute('aria-valuetext')).toBe('33%');
  const precise = await add(
    { determinate: '', value: '33.3' },
    { formatOptions: { maximumFractionDigits: 1 } },
  );
  expect(precise.getAttribute('aria-valuetext')).toBe('33.3%');
});

// SPIN-A07-F04 numeral scripts
test('numberingSystem and -u-nu- tags change the numerals but not aria-valuenow', async () => {
  const arab = await add({
    determinate: '',
    value: '75',
    locale: 'ar-SA',
    'numbering-system': 'arab',
    'show-value': '',
  });
  expect(text(arab, '.value')).toContain('٧٥');
  expect(arab.getAttribute('aria-valuenow')).toBe('75');
  const deva = await add({
    determinate: '',
    value: '75',
    'numbering-system': 'deva',
    'show-value': '',
  });
  expect(text(deva, '.value')).toContain('७५');
  const tagged = await add({
    determinate: '',
    value: '75',
    locale: 'ar-SA-u-nu-arab',
    'show-value': '',
  });
  expect(text(tagged, '.value')).toContain('٧٥');
  const thai = createFormatter('th', 'thai').number(75);
  expect(thai).toBe('๗๕');
});

test('an unsupported numbering system falls back to latn', async () => {
  expect(createFormatter('en', 'zzzzzz').number(75)).toBe('75');
  expect(createFormatter('en', '!!').number(75)).toBe('75');
  const spinner = await add({
    determinate: '',
    value: '75',
    'numbering-system': 'bogusnum',
    'show-value': '',
    locale: 'ar-SA',
  });
  expect(text(spinner, '.value')).toContain('75');
});

// SPIN-A07-F05 bidi isolation
test('the visible label is wrapped in bdi and text stays intact', async () => {
  const label = 'جاري نشر build-402 (staging)';
  const spinner = await add({ label, 'label-placement': 'end', dir: 'rtl' });
  const bdi = spinner.shadowRoot?.querySelector('.label bdi, .sr-only bdi');
  expect(bdi?.textContent).toBe(label);
  expect(css).toMatch(/\.label bdi\s*\{[^}]*unicode-bidi:\s*isolate/);
  expect(spinner.shadowRoot?.querySelector('.label')?.textContent?.trim()).toBe(label);
});

test('the sr-only label of a status spinner and isolate-bidi="false"', async () => {
  const plain = await add({ label: 'Sync' });
  expect(plain.shadowRoot?.querySelector('.sr-only bdi')).not.toBeNull();
  const off = await add({ label: 'Sync', 'isolate-bidi': 'false', 'label-placement': 'end' });
  expect(off.shadowRoot?.querySelector('bdi')).toBeNull();
  expect(text(off, '.label')).toBe('Sync');
  const english = await add({ label: 'مزامنة', 'label-placement': 'end' });
  expect(english.shadowRoot?.querySelector('.label bdi')?.textContent).toBe('مزامنة');
});

// SPIN-A07-F06 runtime lang and dir
test('lang and dir mutations update labels and keep value and spinning', async () => {
  const spinner = await add({ determinate: '', value: '68', 'label-placement': 'end' });
  expect(spinner.getAttribute('aria-valuetext')).toBe('68%');
  document.documentElement.lang = 'es';
  document.documentElement.dir = 'rtl';
  await settle();
  await spinner.updateComplete;
  expect(spinner.getAttribute('aria-label')).toBe('Progreso');
  expect(text(spinner, '.label')).toBe('Cargando');
  expect(spinner.getAttribute('aria-valuetext')).toContain('completado');
  expect(spinner.resolvedDirection).toBe('rtl');
  expect(spinner.value).toBe(68);
  expect(spinner.spinning).toBe(true);
  expect(spinner.getAttribute('aria-valuenow')).toBe('68');
});

test('an ancestor lang change is observed and a switch at 100% keeps it complete', async () => {
  const box = document.createElement('div');
  document.body.append(box);
  const spinner = await add({ determinate: '', value: '100' }, {}, box);
  box.lang = 'ar';
  await settle();
  await spinner.updateComplete;
  expect(spinner.resolvedLocale).toBe('ar');
  expect(spinner.getAttribute('aria-valuenow')).toBe('100');
  expect(spinner.getAttribute('aria-valuetext')).toContain('مكتمل');
});

test('mutations of an ancestor inside another shadow root are observed', async () => {
  const outer = document.createElement('div');
  document.body.append(outer);
  const root = outer.attachShadow({ mode: 'open' });
  const spinner = await add({}, {}, root as unknown as Element);
  outer.lang = 'ja';
  await settle();
  expect(spinner.resolvedLocale).toBe('ja');
});

test('one shared observer is released when the hosts disconnect', async () => {
  const before = localeWatcherCount();
  const a = await add();
  const b = await add();
  expect(localeWatcherCount()).toBe(before + 2);
  a.remove();
  b.remove();
  expect(localeWatcherCount()).toBe(before);
});

// SPIN-A07-F07 script-aware line height
test('line height is 1.35 for Latin and 1.55 for Arabic, Hebrew, CJK', () => {
  expect(css).toMatch(/\.label,\s*\.message\s*\{\s*line-height:\s*1\.35/);
  for (const language of ['ar', 'he', 'ja', 'zh', 'ko'])
    expect(css).toContain(`:lang(${language})`);
  expect(css).toMatch(/:lang\(ko\)\)[^{]*\{\s*line-height:\s*1\.55/);
});

test('an explicit locale is set as lang on the unit so :lang() matches', async () => {
  const spinner = await add({ locale: 'ja', 'label-placement': 'bottom', label: '読み込み中' });
  expect(spinner.shadowRoot?.querySelector('.unit')?.getAttribute('lang')).toBe('ja');
  const inherited = await add({ 'label-placement': 'end' });
  expect(inherited.shadowRoot?.querySelector('.unit')?.hasAttribute('lang')).toBe(false);
});

// SPIN-A07-F08 steps
test('steps compute the percentage and the localized readout', async () => {
  const spinner = await add({ 'current-step': '3', 'total-steps': '8' });
  expect(spinner.getAttribute('role')).toBe('progressbar');
  expect(spinner.getAttribute('aria-valuenow')).toBe(String(Math.round((3 / 8) * 100)));
  expect(spinner.getAttribute('aria-valuetext')).toBe('Step 3 of 8');
  spinner.locale = 'es';
  await spinner.updateComplete;
  expect(spinner.getAttribute('aria-valuetext')).toBe('Paso 3 de 8');
  spinner.locale = 'ar-SA-u-nu-arab';
  await spinner.updateComplete;
  expect(spinner.getAttribute('aria-valuetext')).toContain('٣');
  expect(spinner.getAttribute('aria-valuenow')).toBe('38');
});

test('steps reach 100 percent and invalid totals never give NaN', async () => {
  const done = await add({ 'current-step': '8', 'total-steps': '8' });
  expect(done.getAttribute('aria-valuenow')).toBe('100');
  const over = await add({ 'current-step': '12', 'total-steps': '8' });
  expect(over.getAttribute('aria-valuenow')).toBe('100');
  expect(over.getAttribute('aria-valuetext')).toBe('Step 8 of 8');
  const zero = await add({ 'current-step': '2', 'total-steps': '0' });
  expect(zero.getAttribute('aria-valuenow')).toBe('0');
  expect(zero.getAttribute('aria-valuetext')).toBe('Step 0 of 0');
  const negative = await add({ 'current-step': '-3', 'total-steps': '-5' });
  expect(negative.getAttribute('aria-valuenow')).toBe('0');
  expect(negative.getAttribute('aria-valuetext')).not.toContain('NaN');
});

test('an explicit non-zero value wins over the steps', async () => {
  const spinner = await add({ 'current-step': '1', 'total-steps': '8', value: '60' });
  expect(spinner.getAttribute('aria-valuenow')).toBe('60');
});

// SPIN-A07-F09 slow hint
test('the slow hint appears only after the threshold and is localized', async () => {
  vi.useFakeTimers();
  const spinner = await add({ 'show-elapsed-after-ms': '2500', locale: 'es' });
  const hint = (): string => text(spinner, '.hint');
  expect(spinner.shadowRoot?.querySelector('.hint')?.getAttribute('aria-live')).toBe('polite');
  vi.advanceTimersByTime(2499);
  await spinner.updateComplete;
  expect(hint()).toBe('');
  vi.advanceTimersByTime(1);
  await spinner.updateComplete;
  expect(hint()).toBe(SPINNER_DICTIONARIES.es?.slowHint);
  spinner.slowHintLabel = 'Aún trabajando';
  await spinner.updateComplete;
  expect(hint()).toBe('Aún trabajando');
});

test('stopping or removing the spinner clears the timer and the hint', async () => {
  vi.useFakeTimers();
  const spinner = await add({ 'show-elapsed-after-ms': '1000' });
  vi.advanceTimersByTime(500);
  spinner.spinning = false;
  await spinner.updateComplete;
  vi.advanceTimersByTime(5000);
  await spinner.updateComplete;
  expect(text(spinner, '.hint')).toBe('');
  spinner.spinning = true;
  await spinner.updateComplete;
  vi.advanceTimersByTime(1000);
  await spinner.updateComplete;
  expect(text(spinner, '.hint')).not.toBe('');
  spinner.spinning = false;
  await spinner.updateComplete;
  expect(text(spinner, '.hint')).toBe('');
  const other = await add({ 'show-elapsed-after-ms': '1000' });
  other.remove();
  expect(vi.getTimerCount()).toBe(0);
});

test('without show-elapsed-after-ms there is no hint element', async () => {
  const spinner = await add();
  expect(spinner.shadowRoot?.querySelector('.hint')).toBeNull();
});

// SPIN-A07-F10 formatOptions
test('formatOptions go to Intl.NumberFormat for custom templates', async () => {
  const options = { useGrouping: true };
  const spinner = await add(
    { determinate: '', value: '12500', max: '50000', 'value-format': '{value} items', 'show-value': '', locale: 'de-DE' },
    { formatOptions: options },
  );
  expect(text(spinner, '.value')).toBe(`${new Intl.NumberFormat('de-DE', options).format(12500)} items`);
  expect(spinner.getAttribute('aria-valuetext')).toBe(text(spinner, '.value'));
  const compact = createFormatter('en', undefined, { notation: 'compact' });
  expect(compact.number(12500)).toBe(
    new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 2, useGrouping: false }).format(12500),
  );
});

test('invalid formatOptions fall back and zero or negative numbers are safe', () => {
  const broken = createFormatter('en', undefined, {
    maximumFractionDigits: 500,
    bogus: true,
  } as Intl.NumberFormatOptions);
  expect(broken.number(5)).toBe('5');
  expect(createFormatter('en', undefined, 'oops' as never).number(5)).toBe('5');
  const plain = createFormatter('en');
  expect(plain.number(0)).toBe('0');
  expect(plain.number(-12.345)).toBe(new Intl.NumberFormat('en', { maximumFractionDigits: 2, useGrouping: false }).format(-12.345));
  expect(plain.number(Number.NaN)).toBe('0');
  expect(plain.percent(Number.POSITIVE_INFINITY)).toBe('0%');
});

// SPIN-A07-F11 cancel button
test('the cancel button keeps a 44px target and a logical inline margin', () => {
  expect(css).toMatch(/\.cancel\s*\{[^}]*min-inline-size:\s*44px/);
  expect(css).toMatch(/\.cancel\s*\{[^}]*min-block-size:\s*44px/);
  expect(css).toMatch(/\.cancel\s*\{[^}]*margin-inline-start:/);
});

test('a localized cancel label stays a reachable, named button in rtl', async () => {
  const spinner = await add({ cancelable: '', locale: 'ar', dir: 'rtl' });
  const button = spinner.shadowRoot?.querySelector<HTMLButtonElement>('.cancel');
  expect(button?.textContent?.trim()).toBe('إلغاء');
  expect(button?.tabIndex).toBe(0);
  const custom = await add({ cancelable: '', dir: 'rtl', 'cancel-label': 'إلغاء العملية الطويلة جدا' });
  expect(text(custom, '.cancel')).toBe('إلغاء العملية الطويلة جدا');
});

// SPIN-A07-F12 role descriptions
test('role descriptions are localized through i18n and locale', async () => {
  const spinner = await add({ determinate: '', value: '5', 'localize-role': '', locale: 'es' });
  expect(spinner.getAttribute('role')).toBe('progressbar');
  expect(spinner.getAttribute('aria-roledescription')).toBe('progreso');
  spinner.locale = 'de';
  await spinner.updateComplete;
  expect(spinner.getAttribute('aria-roledescription')).toBe('Fortschritt');
  const status = await add({ 'localize-role': '', locale: 'de' });
  expect(status.getAttribute('role')).toBe('status');
  expect(status.getAttribute('aria-roledescription')).toBe('Status');
});

test('custom role descriptions apply without the flag and never change the role', async () => {
  const spinner = await add(
    { determinate: '', value: '5' },
    { i18n: { progressRoleDescription: 'Upload meter' } },
  );
  expect(spinner.getAttribute('aria-roledescription')).toBe('Upload meter');
  expect(spinner.getAttribute('role')).toBe('progressbar');
  const plain = await add({ determinate: '', value: '5' });
  expect(plain.hasAttribute('aria-roledescription')).toBe(false);
});

test('role="none" and a user-set aria-roledescription are respected', async () => {
  const none = await add({ role: 'none', 'localize-role': '' });
  expect(none.getAttribute('role')).toBe('none');
  expect(none.hasAttribute('aria-roledescription')).toBe(false);
  const own = await add({ 'aria-roledescription': 'custom' });
  expect(own.getAttribute('aria-roledescription')).toBe('custom');
});
