import { afterEach, expect, test, vi } from 'vitest';
import { WarChip } from './war-chip.js';
import { WarChipGroup } from './war-chip-group.js';
// Spanish is an explicit import: the chip texts in `es`.
import './locales/es.js';

void WarChipGroup;

async function add(
  attributes: Record<string, string> = {},
  parent: HTMLElement = document.body,
): Promise<WarChip> {
  const chip = new WarChip();
  for (const [name, value] of Object.entries(attributes))
    chip.setAttribute(name, value);
  parent.append(chip);
  await chip.updateComplete;
  return chip;
}

function part<T extends HTMLElement = HTMLElement>(
  chip: WarChip,
  name: string,
): T | null {
  return chip.shadowRoot?.querySelector<T>(`[part="${name}"]`) ?? null;
}

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('lang');
  document.documentElement.removeAttribute('dir');
  vi.restoreAllMocks();
});

// CHIP-A07-F01 — right-to-left mirroring

test('A07-F01 the dir attribute mirrors the layout and the direction can be inherited', async () => {
  const rtl = await add({ label: 'x', dir: 'rtl' });
  expect(part(rtl, 'base')?.getAttribute('dir')).toBe('rtl');
  expect(rtl.resolvedDirection).toBe('rtl');
  const ltr = await add({ label: 'x', dir: 'ltr' });
  expect(ltr.resolvedDirection).toBe('ltr');
  const host = document.createElement('div');
  host.dir = 'rtl';
  host.style.direction = 'rtl';
  document.body.append(host);
  const inherited = await add({ label: 'x' }, host);
  expect(inherited.resolvedDirection).toBe('rtl');
  expect(part(inherited, 'base')?.getAttribute('dir')).toBe('rtl');
});

test('A07-F01 dir=auto follows the label and a locale derives the direction', async () => {
  const auto = await add({ label: 'مرحبا', dir: 'auto' });
  expect(auto.resolvedDirection).toBe('rtl');
  auto.label = 'Hello';
  await auto.updateComplete;
  expect(auto.resolvedDirection).toBe('ltr');
  expect((await add({ label: 'x', locale: 'he' })).resolvedDirection).toBe(
    'rtl',
  );
});

test('A07-F01 arrow keys follow the direction of the chip', async () => {
  const group = document.createElement('war-chip-group');
  document.body.append(group);
  const chips: WarChip[] = [];
  for (const label of ['One', 'Two', 'Three']) {
    chips.push(await add({ label, variant: 'filter', dir: 'rtl' }, group));
  }
  const press = (chip: WarChip, key: string): boolean =>
    chip.dispatchEvent(
      new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
    );
  const focus = vi.fn();
  for (const chip of chips)
    chip.focusableControl?.addEventListener('focus', () => {
      focus(chip.label);
    });
  press(chips[0]!, 'ArrowLeft');
  expect(focus).toHaveBeenLastCalledWith('Two');
  press(chips[1]!, 'ArrowRight');
  expect(focus).toHaveBeenLastCalledWith('One');
  press(chips[0]!, 'End');
  expect(focus).toHaveBeenLastCalledWith('Three');
  chips.forEach((chip) => chip.setAttribute('dir', 'ltr'));
  press(chips[0]!, 'ArrowRight');
  expect(focus).toHaveBeenLastCalledWith('Two');
  // No wrapping past the ends.
  focus.mockClear();
  press(chips[0]!, 'ArrowLeft');
  expect(focus).not.toHaveBeenCalled();
});

test('A07-F01 icons flip in RTL when marked and the CSS uses logical properties only', () => {
  const css = WarChip.elementStyles
    .map((style) => (style as { cssText: string }).cssText)
    .join('');
  expect(css).toContain("[dir='rtl'] ::slotted([data-war-mirror])");
  expect(css).not.toMatch(/(margin|padding)-(left|right)|\b(left|right):/);
});

// CHIP-A07-F02 — translatable strings

test('A07-F02 every built-in text is translatable and missing keys fall back', async () => {
  const errors = WarChip.setMessages('fr', {
    remove: 'Supprimer',
    statusPending: 'en attente',
    bad: { type: 'plural', argument: 'n', variants: {} },
  });
  expect(Object.keys(errors)).toEqual(['bad']);
  const chip = await add({ label: 'Ada', variant: 'input', locale: 'fr' });
  expect(part(chip, 'remove')?.getAttribute('aria-label')).toBe(
    'Supprimer Ada',
  );
  const status = await add({ status: 'pending', locale: 'fr' });
  expect(part(status, 'label')?.textContent).toContain('en attente');
  const link = await add({
    label: 'Doc',
    href: 'https://example.test',
    locale: 'fr',
  });
  // `externalLink` has no French entry: English is used.
  expect(link.shadowRoot?.querySelector('.sr-only')?.textContent).toContain(
    'external link',
  );
});

test('A07-F02 registered messages re-render chips already on the page', async () => {
  const chip = await add({ label: 'Ada', variant: 'input', locale: 'it' });
  expect(part(chip, 'remove')?.getAttribute('aria-label')).toBe('Remove Ada');
  WarChip.setMessages('it', { remove: 'Rimuovi' });
  await chip.updateComplete;
  expect(part(chip, 'remove')?.getAttribute('aria-label')).toBe('Rimuovi Ada');
});

test('A07-F02 per-chip messages and attributes take precedence, bad templates are ignored', async () => {
  const chip = await add({ label: 'Ada', variant: 'input' });
  chip.setMessages({ remove: 'Delete' });
  await chip.updateComplete;
  expect(part(chip, 'remove')?.getAttribute('aria-label')).toBe('Delete Ada');
  chip.messages = {
    remove: { type: 'plural', argument: 'n', variants: {} } as never,
  };
  await chip.updateComplete;
  expect(part(chip, 'remove')?.getAttribute('aria-label')).toBe('Remove Ada');
  chip.removeLabel = 'Drop';
  await chip.updateComplete;
  expect(part(chip, 'remove')?.getAttribute('aria-label')).toBe('Drop Ada');
});

test('A07-F02 the Spanish catalog is applied from the page language', async () => {
  document.documentElement.lang = 'es';
  const chip = await add({ label: 'Ada', variant: 'input' });
  await vi.waitFor(() =>
    expect(part(chip, 'remove')?.getAttribute('aria-label')).toBe('Quitar Ada'),
  );
});

// CHIP-A07-F03 — locale number formatting

test('A07-F03 counts follow the locale, which can differ from the page language', async () => {
  const chip = await add({
    label: 'Inbox',
    count: '1500',
    'count-max': '9999',
  });
  expect(part(chip, 'count')?.textContent).toBe('1,500');
  chip.locale = 'de';
  await chip.updateComplete;
  expect(part(chip, 'count')?.textContent).toBe('1.500');
  chip.count = 100;
  chip.countMax = 99;
  await chip.updateComplete;
  expect(part(chip, 'count')?.textContent).toBe('99+');
});

test('A07-F03 compact notation is localised and unknown locales fall back', async () => {
  const chip = await add({ label: 'x', locale: 'en' });
  chip.numberFormat = { notation: 'compact' };
  chip.countMax = 100000;
  chip.count = 1500;
  await chip.updateComplete;
  expect(part(chip, 'count')?.textContent).toBe('1.5K');
  chip.locale = 'es';
  await chip.updateComplete;
  expect(part(chip, 'count')?.textContent).toMatch(/^1,5\s?mil$/);
  chip.locale = 'not a locale!!';
  await chip.updateComplete;
  expect(chip.effectiveLocale).toMatch(/^en/);
  expect(part(chip, 'count')?.textContent).toBe('1.5K');
  chip.numberFormat = { style: 'currency' };
  await chip.updateComplete;
  expect(part(chip, 'count')?.textContent).toBe('1,500');
});

// CHIP-A07-F05 — bidirectional text

test('A07-F05 labels are isolated, detect their own direction and are never altered', async () => {
  const text = 'مرحبا Acme (2024)';
  const chip = await add({ label: text });
  const label = part(chip, 'label');
  expect(label?.getAttribute('dir')).toBe('auto');
  expect(label?.getAttribute('data-bidi')).toBe('isolate');
  expect(label?.textContent).toContain(text);
  expect(label?.getAttribute('title')).toBe(text);
  expect(part(chip, 'base')?.getAttribute('dir')).toBe('ltr');
  chip.bidi = 'plaintext';
  await chip.updateComplete;
  expect(part(chip, 'label')?.getAttribute('data-bidi')).toBe('plaintext');
  chip.bidi = 'none';
  await chip.updateComplete;
  expect(part(chip, 'label')?.hasAttribute('dir')).toBe(false);
  chip.bidi = 'bogus' as never;
  await chip.updateComplete;
  expect(chip.bidi).toBe('isolate');
});

test('A07-F05 truncation stays at the end of the inline flow', () => {
  const css = WarChip.elementStyles
    .map((style) => (style as { cssText: string }).cssText)
    .join('');
  expect(css).toContain('text-overflow: ellipsis');
  expect(css).toContain('unicode-bidi: isolate');
});

// CHIP-A07-F06 — numbering systems

test('A07-F06 digits display natively while the data stays a plain number', async () => {
  const chip = await add({
    label: 'x',
    count: '7',
    locale: 'ar',
    'numbering-system': 'arab',
  });
  expect(part(chip, 'count')?.textContent).toBe('٧');
  expect(chip.count).toBe(7);
  chip.numberingSystem = 'deva';
  chip.count = 12;
  await chip.updateComplete;
  expect(part(chip, 'count')?.textContent).toBe('१२');
  expect(typeof chip.count).toBe('number');
});

test('A07-F06 mixed and native digits are normalised on input and bad systems fall back', async () => {
  const chip = await add({ label: 'x', count: '٣٤' });
  expect(chip.count).toBe(34);
  chip.count = '१२' as never;
  await chip.updateComplete;
  expect(chip.count).toBe(12);
  chip.numberingSystem = 'zzzz';
  await chip.updateComplete;
  expect(part(chip, 'count')?.textContent).toBe('12');
  chip.numberingSystem = '!';
  await chip.updateComplete;
  expect(part(chip, 'count')?.textContent).toBe('12');
});

// CHIP-A07-F07 — plural-aware messages

test('A07-F07 the count message uses the plural form of the language', async () => {
  const chip = await add({ label: 'x', locale: 'pl', 'count-max': '1000' });
  chip.messages = {
    items: {
      type: 'plural',
      argument: 'count',
      variants: {
        '=0': 'brak elementów',
        one: '# element',
        few: '# elementy',
        many: '# elementów',
        other: '# elementu',
      },
    },
  };
  const title = async (count: number): Promise<string | null | undefined> => {
    chip.count = count;
    await chip.updateComplete;
    return part(chip, 'count')?.getAttribute('title');
  };
  expect(await title(0)).toBe('brak elementów');
  expect(await title(1)).toBe('1 element');
  expect(await title(3)).toBe('3 elementy');
  expect(await title(5)).toBe('5 elementów');
  expect(await title(22)).toBe('22 elementy');
  // A template missing categories falls back to `other`; invalid ones to the catalog.
  chip.messages = {
    items: { type: 'plural', argument: 'count', variants: { other: '# x' } },
  };
  expect(await title(5)).toBe('5 x');
  chip.messages = { items: 'broken {count' };
  chip.locale = 'en';
  expect(await title(1)).toBe('1 item');
  expect(await title(2)).toBe('2 items');
});

// CHIP-A07-F08 — locale switching at run time

test('A07-F08 switching the locale keeps state and reports the change once', async () => {
  const chip = await add({
    label: 'Inbox',
    variant: 'filter',
    count: '1500',
    'count-max': '9999',
    selected: '',
  });
  const change = vi.fn();
  chip.addEventListener('war-localechange', change);
  chip.locale = 'de';
  await chip.updateComplete;
  expect(change).toHaveBeenCalledOnce();
  expect((change.mock.calls[0]?.[0] as CustomEvent).detail).toEqual({
    locale: 'de',
    direction: 'ltr',
  });
  expect(chip.selected).toBe(true);
  expect(part(chip, 'count')?.textContent).toBe('1.500');
  chip.locale = 'de';
  chip.requestUpdate();
  await chip.updateComplete;
  expect(change).toHaveBeenCalledOnce();
});

test('A07-F08 rapid changes collapse into one event and direction follows the locale', async () => {
  const chip = await add({ label: 'x', locale: 'en' });
  const change = vi.fn();
  chip.addEventListener('war-localechange', change);
  chip.locale = 'fr';
  chip.locale = 'de';
  chip.locale = 'ar';
  await chip.updateComplete;
  expect(change).toHaveBeenCalledOnce();
  expect((change.mock.calls[0]?.[0] as CustomEvent).detail).toEqual({
    locale: 'ar',
    direction: 'rtl',
  });
  expect(part(chip, 'base')?.getAttribute('dir')).toBe('rtl');
  expect(part(chip, 'base')?.getAttribute('lang')).toBe('ar');
});

test('A07-F08 an invalid locale falls back without a change event and page language changes are noticed', async () => {
  const chip = await add({ label: 'x' });
  const change = vi.fn();
  chip.addEventListener('war-localechange', change);
  chip.locale = '###';
  await chip.updateComplete;
  expect(change).not.toHaveBeenCalled();
  document.documentElement.lang = 'es';
  await vi.waitFor(() => expect(change).toHaveBeenCalledOnce());
  const detail = (change.mock.calls[0]?.[0] as CustomEvent<{ locale: string }>)
    .detail;
  expect(detail.locale).toBe('es');
});
