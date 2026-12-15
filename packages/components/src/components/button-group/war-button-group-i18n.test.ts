import { afterEach, expect, test, vi } from 'vitest';
import '../button/war-button.js';
import { WarButton } from '../button/war-button.js';
import {
  abbreviateButtonLabel,
  buttonGroupWeekStart,
  normalizeButtonGroupDigits,
  truncateButtonGroupMiddle,
} from './exports.js';
import { WarButtonGroup } from './war-button-group.js';
// Spanish is an explicit import: the button-group texts in `es`.
import './locales/es.js';

type ButtonSpec = string | [string, Record<string, string>];

function makeButton(spec: ButtonSpec): WarButton {
  const [text, attrs] = typeof spec === 'string' ? [spec, {}] : spec;
  const el = document.createElement('war-button') as WarButton;
  if (text !== '') el.textContent = text;
  for (const [name, value] of Object.entries(attrs)) el.setAttribute(name, value);
  return el;
}

async function mount(
  attrs: Record<string, string> = {},
  buttons: ButtonSpec[] = ['One', 'Two', 'Three'],
  parent: HTMLElement = document.body,
): Promise<WarButtonGroup> {
  const group = new WarButtonGroup();
  group.setAttribute('label', 'Actions');
  for (const [name, value] of Object.entries(attrs)) {
    group.setAttribute(name, value);
  }
  group.append(...buttons.map(makeButton));
  parent.append(group);
  await group.updateComplete;
  return group;
}

const part = <T extends HTMLElement = HTMLElement>(
  group: WarButtonGroup,
  name: string,
): T | null =>
  group.shadowRoot?.querySelector<T>(`[part="${name}"]`) ?? null;

const kids = (group: WarButtonGroup): WarButton[] => [
  ...group.querySelectorAll<WarButton>(':scope > war-button'),
];

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('lang');
  document.documentElement.removeAttribute('dir');
  vi.restoreAllMocks();
});

// BUTTO-A07-F01 — Right-to-left mirroring

test('BUTTO-A07-F01 dir attribute, inheritance, auto detection and locale direction work', async () => {
  const rtl = await mount({ dir: 'rtl' });
  expect(rtl.resolvedDirection).toBe('rtl');
  expect(part(rtl, 'group')?.getAttribute('dir')).toBe('rtl');

  const ltr = await mount({ dir: 'ltr' });
  expect(ltr.resolvedDirection).toBe('ltr');
  expect(part(ltr, 'group')?.getAttribute('dir')).toBe('ltr');

  const host = document.createElement('div');
  host.dir = 'rtl';
  host.style.direction = 'rtl';
  document.body.append(host);
  const inherited = await mount({}, ['A', 'B'], host);
  expect(inherited.resolvedDirection).toBe('rtl');
  expect(part(inherited, 'group')?.getAttribute('dir')).toBe('rtl');

  const auto = await mount({ dir: 'auto', label: 'مرحبا' });
  expect(auto.resolvedDirection).toBe('rtl');
  auto.label = 'Hello';
  await auto.updateComplete;
  expect(auto.resolvedDirection).toBe('ltr');

  const byLocale = await mount({ locale: 'he' });
  expect(byLocale.resolvedDirection).toBe('rtl');
});

test('BUTTO-A07-F01 arrow keys mirror in RTL and follow vertical orientation', async () => {
  const group = await mount({ dir: 'rtl' });
  const buttons = kids(group);
  await Promise.all(buttons.map((b) => b.updateComplete));
  const focused: string[] = [];
  for (const button of buttons) {
    button.shadowRoot
      ?.querySelector('[part="base"]')
      ?.addEventListener('focus', () => focused.push(button.textContent ?? ''));
  }
  const press = (target: HTMLElement, key: string) =>
    target.dispatchEvent(
      new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
    );

  press(buttons[0]!, 'ArrowLeft');
  expect(focused.at(-1)).toBe('Two');
  press(buttons[1]!, 'ArrowRight');
  expect(focused.at(-1)).toBe('One');
  press(buttons[0]!, 'End');
  expect(focused.at(-1)).toBe('Three');
  press(buttons[2]!, 'Home');
  expect(focused.at(-1)).toBe('One');

  group.orientation = 'vertical';
  await group.updateComplete;
  press(buttons[0]!, 'ArrowDown');
  expect(focused.at(-1)).toBe('Two');
  press(buttons[1]!, 'ArrowUp');
  expect(focused.at(-1)).toBe('One');
});

test('BUTTO-A07-F01 RTL CSS mirrors attached corners and marked icons', () => {
  const css = [WarButtonGroup.styles]
    .flat(3)
    .map((style) => String((style as { cssText?: string }).cssText ?? ''))
    .join('\n');
  expect(css).toContain(":host(:dir(rtl))");
  expect(css).toContain("[part='group'][dir='rtl']");
  expect(css).toContain('[data-war-mirror]');
  expect(css).toContain('transform: scaleX(-1)');
});

// BUTTO-A07-F02 — Translatable strings

test('BUTTO-A07-F02 built-in texts are translatable globally and fall back to English', async () => {
  const rejected = WarButtonGroup.setMessages('fr', {
    buttonGroupEmpty: 'Aucune action disponible',
    moreActions: 'Plus d’actions',
    bad: { type: 'plural', argument: 'count', variants: {} },
  });
  expect(Object.keys(rejected)).toEqual(['bad']);

  const empty = await mount({ locale: 'fr', clearable: '' }, []);
  expect(part(empty, 'empty')?.textContent).toBe('Aucune action disponible');
  expect(part(empty, 'empty')?.hasAttribute('hidden')).toBe(false);

  const withMenu = await mount({ locale: 'fr', overflow: 'menu' });
  const overflowBtn = withMenu.shadowRoot?.querySelector(
    '.trigger[data-kind="overflow"]',
  );
  expect(overflowBtn?.getAttribute('aria-label')).toBe('Plus d’actions');

  // Missing key falls back to English.
  expect(withMenu.formatMessage('confirmYes')).toBe('Confirm');
});

test('BUTTO-A07-F02 per-group overrides, late updates and Spanish catalog work', async () => {
  const group = await mount({ locale: 'it' }, []);
  expect(part(group, 'empty')?.textContent).toBe('No actions available.');

  WarButtonGroup.setMessages('it', { buttonGroupEmpty: 'Nessuna azione' });
  await group.updateComplete;
  expect(part(group, 'empty')?.textContent).toBe('Nessuna azione');

  group.setMessages({ buttonGroupEmpty: 'Vuoto' });
  await group.updateComplete;
  expect(part(group, 'empty')?.textContent).toBe('Vuoto');

  group.messages = {
    buttonGroupEmpty: { type: 'plural', argument: 'n', variants: {} },
  };
  await group.updateComplete;
  expect(part(group, 'empty')?.textContent).toBe('Nessuna azione');

  document.documentElement.lang = 'es';
  const esGroup = await mount({}, []);
  await vi.waitFor(() =>
    expect(part(esGroup, 'empty')?.textContent).toBe(
      'No hay acciones disponibles.',
    ),
  );
});

// BUTTO-A07-F03 — Locale number formatting

test('BUTTO-A07-F03 badges and numeric buttons follow locale and compact notation', async () => {
  const group = await mount(
    { locale: 'en-US', 'badge-max': '9999' },
    [
      ['Inbox', { badge: '1500', 'badge-label': 'unread' }],
      ['', { 'data-number': '2500', value: '2500' }],
    ],
  );
  const first = kids(group)[0]!;
  const second = kids(group)[1]!;
  expect(first.querySelector('[data-war-group-badge]')?.textContent).toBe(
    '1,500',
  );
  expect(second.querySelector('[data-war-group-formatted]')?.textContent).toBe(
    '2,500',
  );
  expect(first.getAttribute('description')).toContain('1,500 unread');

  group.locale = 'de-DE';
  await group.updateComplete;
  expect(first.querySelector('[data-war-group-badge]')?.textContent).toBe(
    '1.500',
  );
  expect(second.querySelector('[data-war-group-formatted]')?.textContent).toBe(
    '2.500',
  );

  group.locale = 'en-US';
  group.numberFormat = { notation: 'compact' };
  await group.updateComplete;
  expect(first.querySelector('[data-war-group-badge]')?.textContent).toBe(
    '1.5K',
  );

  group.locale = 'not a locale!!';
  await group.updateComplete;
  expect(group.effectiveLocale).toMatch(/^en/);
  expect(group.formatNumber(1234567)).toBe('1.2M');
});

// BUTTO-A07-F04 — Dates, times and calendars

test('BUTTO-A07-F04 formats dates with calendar, timeZone, relative forms and weekStart', async () => {
  const iso = '2026-03-01T12:00:00Z';
  const group = await mount(
    {
      locale: 'ar-SA',
      calendar: 'islamic',
      'time-zone': 'Asia/Riyadh',
      mode: 'single',
      value: iso,
    },
    [['', { 'data-date': iso, value: iso }]],
  );
  const expectedHijri = new Intl.DateTimeFormat('ar-SA', {
    dateStyle: 'medium',
    calendar: 'islamic',
    timeZone: 'Asia/Riyadh',
  }).format(new Date(iso));

  const formattedEl = kids(group)[0]?.querySelector(
    '[data-war-group-formatted]',
  );
  expect(formattedEl?.textContent).toBe(expectedHijri);
  expect(group.formattedSelected).toEqual([expectedHijri]);
  expect(group.weekStart).toBe(0);
  expect(buttonGroupWeekStart('ar-EG')).toBe(6);
  expect(buttonGroupWeekStart('en-US')).toBe(0);
  expect(buttonGroupWeekStart('es-ES')).toBe(1);

  expect(group.formatDate('invalid-date')).toBeUndefined();
  group.calendar = 'not-a-calendar';
  await group.updateComplete;
  expect(group.formatDate(iso)).toBeTruthy();

  const relGroup = await mount(
    { locale: 'en-US' },
    [['', { 'data-relative-date': new Date(Date.now() - 86_400_000).toISOString() }]],
  );
  expect(
    kids(relGroup)[0]?.querySelector('[data-war-group-formatted]')?.textContent,
  ).toBe('yesterday');
});

// BUTTO-A07-F05 — Bidirectional text

test('BUTTO-A07-F05 isolates mixed-direction labels and truncates safely at grapheme boundaries', async () => {
  const mixed = 'مرحبا WarUI (2026)!';
  const group = await mount({ label: mixed }, [
    ['طلب #42 — Riyadh', { value: 'order' }],
  ]);
  const labelEl = part(group, 'label');
  expect(labelEl?.getAttribute('dir')).toBe('auto');
  expect(labelEl?.getAttribute('data-bidi')).toBe('isolate');
  expect(labelEl?.textContent).toBe(mixed);

  const btn = kids(group)[0]!;
  expect(btn.getAttribute('dir')).toBe('auto');
  expect(btn.getAttribute('data-war-group-bidi')).toBe('isolate');

  group.bidi = 'plaintext';
  await group.updateComplete;
  expect(part(group, 'label')?.getAttribute('data-bidi')).toBe('plaintext');

  group.isolate = false;
  await group.updateComplete;
  expect(group.bidi).toBe('none');
  expect(part(group, 'label')?.hasAttribute('dir')).toBe(false);

  group.bidi = 'bogus' as never;
  await group.updateComplete;
  expect(group.bidi).toBe('isolate');

  const emoji = '👋🏽AlphaOmega';
  expect(truncateButtonGroupMiddle(emoji, 6, 'en')).toBe('👋🏽Al…ga');
});

// BUTTO-A07-F06 — Numbering systems and digits

test('BUTTO-A07-F06 displays native digits while keeping plain numbers and normalising inputs', async () => {
  const group = await mount(
    {
      locale: 'ar',
      'numbering-system': 'arab',
      mode: 'single',
      'badge-max': '999',
    },
    [
      ['Items', { badge: '42', value: '42' }],
      ['', { 'data-number': '١٥', value: '15' }],
    ],
  );
  group.value = 42;
  await group.updateComplete;

  expect(
    kids(group)[0]?.querySelector('[data-war-group-badge]')?.textContent,
  ).toBe('٤٢');
  expect(
    kids(group)[1]?.querySelector('[data-war-group-formatted]')?.textContent,
  ).toBe('١٥');
  expect(group.value).toBe(42);
  expect(typeof group.value).toBe('number');
  expect(normalizeButtonGroupDigits('٣٤٥')).toBe(345);

  group.numberingSystem = 'deva';
  await group.updateComplete;
  expect(
    kids(group)[0]?.querySelector('[data-war-group-badge]')?.textContent,
  ).toBe('४२');

  group.numberingSystem = 'zzzz';
  await group.updateComplete;
  expect(
    kids(group)[0]?.querySelector('[data-war-group-badge]')?.textContent,
  ).toMatch(/42|٤٢/);
});

// BUTTO-A07-F07 — Plural-aware messages

test('BUTTO-A07-F07 pluralRules and messageFormat handle Polish categories and validate templates', async () => {
  const group = await mount({ locale: 'pl' });
  expect(group.pluralRules(1)).toBe('one');
  expect(group.pluralRules(3)).toBe('few');
  expect(group.pluralRules(5)).toBe('many');

  const template = {
    type: 'plural',
    argument: 'count',
    variants: {
      '=0': 'brak opcji',
      one: '# opcja',
      few: '# opcje',
      many: '# opcji',
      other: '# opcji',
    },
  };
  expect(group.messageFormat(template, { count: 0 })).toBe('brak opcji');
  expect(group.messageFormat(template, { count: 1 })).toBe('1 opcja');
  expect(group.messageFormat(template, { count: 3 })).toBe('3 opcje');
  expect(group.messageFormat(template, { count: 5 })).toBe('5 opcji');

  expect(group.messageFormat('broken {count', { count: 2 })).toBe('');
  expect(group.formatMessage('buttonGroupSelected', { count: 0 })).toBe(
    'None selected',
  );
});

// BUTTO-A07-F08 — Locale switching at run time

test('BUTTO-A07-F08 runtime locale switch keeps state and focus and emits war-localechange once', async () => {
  const group = await mount(
    { mode: 'single', value: 'two', locale: 'en-US' },
    [
      ['One', { value: 'one' }],
      ['Two', { value: 'two', badge: '1200' }],
    ],
  );
  group.badgeMax = 9999;
  await group.updateComplete;

  const btn = kids(group)[1]!;
  await btn.updateComplete;
  const base = btn.shadowRoot?.querySelector<HTMLElement>('[part="base"]');
  base?.focus();

  const events: CustomEvent[] = [];
  group.addEventListener('war-localechange', (e) =>
    events.push(e as CustomEvent),
  );

  group.locale = 'fr-FR';
  group.locale = 'de-DE';
  group.locale = 'ar-EG';
  await group.updateComplete;

  expect(events).toHaveLength(1);
  expect(events[0]?.detail).toEqual({ locale: 'ar-EG', direction: 'rtl' });
  expect(group.value).toBe('two');
  expect(group.resolvedDirection).toBe('rtl');
  expect(part(group, 'group')?.getAttribute('dir')).toBe('rtl');
  expect(group.shadowRoot?.querySelector('#locale-status')?.textContent).toContain(
    'ar-EG',
  );

  // Invalid locale from default falls back without firing war-localechange.
  const fresh = await mount({});
  const initialLocale = fresh.effectiveLocale;
  const freshEvents: CustomEvent[] = [];
  fresh.addEventListener('war-localechange', (e) =>
    freshEvents.push(e as CustomEvent),
  );
  fresh.locale = '###';
  await fresh.updateComplete;
  expect(freshEvents).toHaveLength(0);
  expect(fresh.effectiveLocale).toBe(initialLocale);

  // Invalid locale after 'ar-EG' falls back cleanly to page/navigator locale.
  group.locale = '###';
  await group.updateComplete;
  expect(group.effectiveLocale).toBe(initialLocale);
  expect(events).toHaveLength(2);

  // Page language changes also notify groups without an explicit valid locale.
  document.documentElement.lang = 'es';
  await vi.waitFor(() => expect(freshEvents).toHaveLength(1));
  expect((freshEvents[0]?.detail as { locale: string }).locale).toBe('es');
});

// BUTTO-A07-F09 — Currency and unit localisation

test('BUTTO-A07-F09 localises currencies, units, metric/imperial conversion and spoken descriptions', async () => {
  const group = await mount(
    {
      locale: 'de-DE',
      currency: 'EUR',
      mode: 'single',
      value: '99',
    },
    [
      ['', { 'data-amount': '99', value: '99' }],
      ['', { 'data-amount': '10', 'data-unit': 'kilometer', value: '10' }],
    ],
  );
  const priceText =
    kids(group)[0]?.querySelector('[data-war-group-formatted]')?.textContent ??
    '';
  expect(priceText).toContain('€');
  expect(group.formattedSelected).toEqual([priceText]);

  group.locale = 'en-US';
  group.unitSystem = 'imperial';
  await group.updateComplete;
  const distBtn = kids(group)[1]!;
  const distText =
    distBtn.querySelector('[data-war-group-formatted]')?.textContent ?? '';
  expect(distText).toContain('6.2');
  expect(distText).toContain('mi');
  expect(distBtn.getAttribute('description')).toContain('miles');

  // Invalid currency codes fall back cleanly to locale number formatting.
  expect(group.formatQuantity(50, { currency: 'INVALID' })).toBe('50');
  expect(group.formatQuantity(50, { currency: 'ZZZ' })).toContain('50');
});

// BUTTO-A07-F10 — Locale-aware sorting and labels

test('BUTTO-A07-F10 sortByLocale orders buttons by locale and abbreviate keeps full tooltip and value', async () => {
  const group = await mount({ mode: 'single', abbreviate: '6' }, [
    'Zebra',
    'Ångström',
    'Alpha',
    'Äpfel',
  ]);
  expect(kids(group)[1]?.querySelector('[data-war-group-display]')?.textContent).toBe(
    'Ångst…',
  );
  expect(kids(group)[1]?.getAttribute('title')).toBe('Ångström');

  group.sortByLocale('sv-SE');
  await group.updateComplete;
  const svOrder = kids(group).map((b) => b.getAttribute('title'));
  expect(svOrder).toEqual(['Alpha', 'Zebra', 'Ångström', 'Äpfel']);
  expect(kids(group)[0]?.getAttribute('data-war-group-position')).toBe('first');
  expect(kids(group).at(-1)?.getAttribute('data-war-group-position')).toBe(
    'last',
  );

  // Value stays the full un-abbreviated label.
  kids(group)[2]!.click();
  await group.updateComplete;
  expect(group.value).toBe('Ångström');

  expect(abbreviateButtonLabel('👩‍👩‍👧‍👦Family', 3, 'en')).toBe('👩‍👩‍👧‍👦F…');
});

// BUTTO-A07-F11 — Pseudo-locale and layout testing

test('BUTTO-A07-F11 pseudoLocale expands visible text without polluting accessible names', async () => {
  const group = await mount(
    { label: 'Formatting', 'pseudo-locale': '' },
    ['Bold', 'Italic'],
  );
  const labelEl = part(group, 'label');
  const innerGroup = part(group, 'group');
  expect(labelEl?.textContent).toMatch(/^\[.+!+\]$/);
  expect(labelEl?.getAttribute('aria-hidden')).toBe('true');
  expect(innerGroup?.getAttribute('aria-label')).toBe('Formatting');

  const btn = kids(group)[0]!;
  expect(
    btn.querySelector('[data-war-group-display]')?.textContent,
  ).toMatch(/^\[.+!+\]$/);
  expect(btn.getAttribute('aria-label')).toBe('Bold');

  group.pseudoLocale = false;
  await group.updateComplete;
  expect(labelEl?.textContent).toBe('Formatting');
  expect(btn.textContent?.trim()).toBe('Bold');
});

// BUTTO-A07-F12 — Vertical and complex scripts

test('BUTTO-A07-F12 supports vertical writing modes, lineHeight and vertical arrow navigation', async () => {
  const group = await mount(
    { 'writing-mode': 'vertical-rl', 'line-height': '1.8' },
    ['縦書き', '日本語', '文字'],
  );
  expect(group.writingMode).toBe('vertical-rl');
  expect(group.getAttribute('writing-mode')).toBe('vertical-rl');
  expect(group.style.getPropertyValue('--war-button-group-line-height')).toBe(
    '1.8',
  );

  const buttons = kids(group);
  await Promise.all(buttons.map((b) => b.updateComplete));
  const focused: string[] = [];
  for (const button of buttons) {
    button.shadowRoot
      ?.querySelector('[part="base"]')
      ?.addEventListener('focus', () => focused.push(button.textContent ?? ''));
  }
  buttons[0]!.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'ArrowDown',
      bubbles: true,
      cancelable: true,
    }),
  );
  expect(focused.at(-1)).toBe('日本語');

  group.writingMode = 'invalid-mode' as never;
  await group.updateComplete;
  expect(group.writingMode).toBe('horizontal-tb');
});
