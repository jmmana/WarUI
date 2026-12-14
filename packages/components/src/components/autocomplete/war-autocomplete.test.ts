import './autocomplete-feature-all.js';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { WarAutocomplete } from './war-autocomplete.js';

const countries = ['Austria', 'Belgium', 'Brazil', 'Canada', 'Chile'];

async function create(
  setup: (el: WarAutocomplete) => void = () => undefined,
): Promise<WarAutocomplete> {
  const el = new WarAutocomplete();
  el.options = countries;
  setup(el);
  document.body.append(el);
  await el.updateComplete;
  return el;
}

const input = (el: WarAutocomplete): HTMLInputElement => {
  const node = el.shadowRoot?.querySelector<HTMLInputElement>('[part=input]');
  if (!node) throw new Error('no input');
  return node;
};
const optionTexts = (el: WarAutocomplete): string[] =>
  [...(el.shadowRoot?.querySelectorAll('[role=option]') ?? [])].map(
    (o) => o.textContent.trim().split('\n')[0] ?? '',
  );

async function type(el: WarAutocomplete, text: string): Promise<void> {
  const field = input(el);
  field.value = text;
  field.dispatchEvent(new Event('input', { bubbles: true }));
  await el.updateComplete;
}

async function press(el: WarAutocomplete, key: string): Promise<void> {
  input(el).dispatchEvent(
    new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
  );
  await el.updateComplete;
}

afterEach(() => document.body.replaceChildren());

describe('war-autocomplete structure and ARIA', () => {
  it('renders a combobox with a listbox popup', async () => {
    const el = await create();
    const field = input(el);
    expect(field.getAttribute('role')).toBe('combobox');
    expect(field.getAttribute('aria-autocomplete')).toBe('list');
    expect(field.getAttribute('aria-expanded')).toBe('false');
    const list = el.shadowRoot?.querySelector('[role=listbox]');
    expect(field.getAttribute('aria-controls')).toBe(list?.id);
    expect(list?.hasAttribute('hidden')).toBe(true);
  });

  it('opens on typing, filters and announces the count', async () => {
    const el = await create();
    await type(el, 'br');
    expect(input(el).getAttribute('aria-expanded')).toBe('true');
    expect(optionTexts(el)).toEqual(['Brazil']);
    expect(
      el.shadowRoot?.querySelector('[part=status]')?.textContent.trim(),
    ).toBe('1 result available');
  });

  it('shows the empty row when nothing matches', async () => {
    const el = await create();
    await type(el, 'zzz');
    expect(
      el.shadowRoot?.querySelector('[part=empty]')?.textContent.trim(),
    ).toBe('No results');
    expect(
      el.shadowRoot?.querySelector('[part=status]')?.textContent.trim(),
    ).toBe('No results');
  });

  it('moves the active option with the arrows and exposes it with aria-activedescendant', async () => {
    const el = await create();
    await type(el, 'b');
    await press(el, 'ArrowDown');
    await press(el, 'ArrowDown');
    const options = [
      ...(el.shadowRoot?.querySelectorAll('[role=option]') ?? []),
    ];
    const activeId = input(el).getAttribute('aria-activedescendant');
    expect(activeId).toBe(options[1]?.id);
    expect(options[1]?.getAttribute('part')).toContain('option-active');
    await press(el, 'ArrowUp');
    expect(input(el).getAttribute('aria-activedescendant')).toBe(
      options[0]?.id,
    );
  });
});

describe('war-autocomplete selection', () => {
  it('selects with Enter, closes and emits war-change', async () => {
    const el = await create();
    const onChange = vi.fn();
    el.addEventListener('war-change', (e) => {
      onChange((e as CustomEvent<unknown>).detail);
    });
    await type(el, 'ch');
    await press(el, 'ArrowDown');
    await press(el, 'Enter');
    expect(el.value).toBe('Chile');
    expect(input(el).value).toBe('Chile');
    expect(input(el).getAttribute('aria-expanded')).toBe('false');
    expect(onChange).toHaveBeenCalledWith({ value: 'Chile', reason: 'select' });
  });

  it('selects with a click', async () => {
    const el = await create();
    await type(el, 'can');
    el.shadowRoot?.querySelector<HTMLElement>('[role=option]')?.click();
    await el.updateComplete;
    expect(el.value).toBe('Canada');
  });

  it('shows all options again after a selection when reopened', async () => {
    const el = await create();
    await type(el, 'chi');
    await press(el, 'ArrowDown');
    await press(el, 'Enter');
    await press(el, 'ArrowDown');
    expect(optionTexts(el)).toHaveLength(countries.length);
    expect(
      el.shadowRoot?.querySelector('[aria-selected=true]')?.textContent,
    ).toContain('Chile');
  });

  it('Escape closes the list, then reverts typed text', async () => {
    const el = await create((e) => (e.value = 'Brazil'));
    await type(el, 'xx');
    await press(el, 'Escape');
    expect(input(el).getAttribute('aria-expanded')).toBe('false');
  });

  it('reads the initial value as its label', async () => {
    const el = await create((e) => (e.value = 'Brazil'));
    expect(input(el).value).toBe('Brazil');
  });

  it('supports object options with fields', async () => {
    const el = new WarAutocomplete();
    el.options = [
      { id: 1, name: 'Paris', info: 'France' },
      { id: 2, name: 'Berlin', info: 'Germany', off: true },
    ];
    el.textField = 'name';
    el.valueField = 'id';
    el.descriptionField = 'info';
    el.disabledField = 'off';
    document.body.append(el);
    await el.updateComplete;
    await type(el, '');
    input(el).dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await el.updateComplete;
    const options = el.shadowRoot?.querySelectorAll('[role=option]');
    expect(options?.[0]?.textContent).toContain('France');
    expect(options?.[1]?.getAttribute('aria-disabled')).toBe('true');
    (options?.[1] as HTMLElement).click();
    await el.updateComplete;
    expect(el.value).toBe('');
    (options?.[0] as HTMLElement).click();
    await el.updateComplete;
    expect(el.value).toBe('1');
    expect(el.selectedOption).toMatchObject({ name: 'Paris' });
  });
});

describe('war-autocomplete options', () => {
  it('supports diacritic-insensitive and fuzzy matching', async () => {
    const el = await create((e) => {
      e.options = ['Café', 'Tea'];
      e.ignoreDiacritics = true;
    });
    await type(el, 'cafe');
    expect(optionTexts(el)).toEqual(['Café']);
    el.match = 'fuzzy';
    el.ignoreDiacritics = false;
    await el.updateComplete;
    await type(el, 'cofé');
    expect(optionTexts(el)).toContain('Café');
  });

  it('does not open below min-length', async () => {
    const el = await create((e) => (e.minLength = 3));
    await type(el, 'br');
    expect(input(el).getAttribute('aria-expanded')).toBe('false');
    await type(el, 'bra');
    expect(input(el).getAttribute('aria-expanded')).toBe('true');
  });

  it('highlights the first option with auto-highlight', async () => {
    const el = await create((e) => (e.autoHighlight = true));
    await type(el, 'b');
    expect(
      el.shadowRoot?.querySelector('[part~=option-active]')?.textContent,
    ).toContain('Belgium');
  });
});

describe('war-autocomplete free text, clear and states', () => {
  it('accepts custom text with allow-custom on Enter', async () => {
    const el = await create((e) => (e.allowCustom = true));
    await type(el, 'Narnia');
    await press(el, 'Enter');
    expect(el.value).toBe('Narnia');
  });

  it('clears with the clear button', async () => {
    const el = await create((e) => {
      e.clearable = true;
      e.value = 'Chile';
    });
    const button = el.shadowRoot?.querySelector<HTMLElement>('[part=clear]');
    expect(button).not.toBeNull();
    button?.click();
    await el.updateComplete;
    expect(el.value).toBe('');
    expect(input(el).value).toBe('');
  });

  it('ignores keys and opening while disabled or read-only', async () => {
    const disabled = await create((e) => (e.disabled = true));
    await press(disabled, 'ArrowDown');
    expect(input(disabled).getAttribute('aria-expanded')).toBe('false');
    expect(input(disabled).disabled).toBe(true);
    const readonly = await create((e) => (e.readonly = true));
    await press(readonly, 'ArrowDown');
    expect(input(readonly).getAttribute('aria-expanded')).toBe('false');
  });

  it('emits open and close', async () => {
    const el = await create();
    const events: string[] = [];
    el.addEventListener('war-open', () => events.push('open'));
    el.addEventListener('war-close', () => events.push('close'));
    await press(el, 'ArrowDown');
    await press(el, 'Escape');
    expect(events).toEqual(['open', 'close']);
  });

  it('is registered as war-autocomplete', () => {
    expect(customElements.get('war-autocomplete')).toBe(WarAutocomplete);
  });
});

describe('war-autocomplete async dataSource', () => {
  const settle = async (el: WarAutocomplete): Promise<void> => {
    for (let i = 0; i < 5; i++) {
      await new Promise((r) => setTimeout(r, 5));
      await el.updateComplete;
    }
  };

  it('loads options from the data source and shows them', async () => {
    const calls: string[] = [];
    const el = await create((e) => {
      e.options = [];
      e.debounce = 0;
      e.dataSource = ({ query }) => {
        calls.push(query);
        return countries.filter((c) =>
          c.toLowerCase().startsWith(query.toLowerCase()),
        );
      };
    });
    await type(el, 'ch');
    await settle(el);
    expect(calls).toContain('ch');
    expect(optionTexts(el)).toEqual(['Chile']);
  });

  it('shows the loading text while the request is pending', async () => {
    let release: (items: string[]) => void = () => undefined;
    const el = await create((e) => {
      e.options = [];
      e.debounce = 0;
      e.dataSource = () =>
        new Promise<string[]>((resolve) => {
          release = resolve;
        });
    });
    await type(el, 'a');
    await settle(el);
    expect(
      el.shadowRoot?.querySelector('[part~=loading]')?.textContent,
    ).toContain('Loading');
    release(['Austria']);
    await settle(el);
    expect(optionTexts(el)).toEqual(['Austria']);
  });

  it('shows the error text when the source fails', async () => {
    const el = await create((e) => {
      e.options = [];
      e.debounce = 0;
      e.dataSource = () => Promise.reject(new Error('boom'));
    });
    await type(el, 'a');
    await settle(el);
    expect(
      el.shadowRoot?.querySelector('[part~=error]')?.textContent,
    ).toContain('Could not load');
  });

  it('selects an option that came from the source', async () => {
    const el = await create((e) => {
      e.options = [];
      e.debounce = 0;
      e.dataSource = () => ['Brazil', 'Belgium'];
    });
    await type(el, 'b');
    await settle(el);
    (
      el.shadowRoot?.querySelectorAll('[role=option]')[1] as HTMLElement
    ).click();
    await el.updateComplete;
    expect(input(el).value).toBe('Belgium');
  });
});

describe('war-autocomplete grouping', () => {
  const cities = [
    { name: 'Lima', country: 'Cuba' },
    { name: 'Rome', country: 'Italy' },
    { name: 'Cusco', country: 'Cuba' },
    { name: 'Milan', country: 'Italy' },
  ];
  const grouped = (e: WarAutocomplete): void => {
    e.options = cities;
    e.textField = 'name';
    e.valueField = 'name';
    e.groupBy = 'country';
  };

  it('renders options under labelled groups', async () => {
    const el = await create(grouped);
    input(el).click();
    await el.updateComplete;
    const groups = [...(el.shadowRoot?.querySelectorAll('[role=group]') ?? [])];
    expect(groups).toHaveLength(2);
    const labels = [
      ...(el.shadowRoot?.querySelectorAll('[part=group-label]') ?? []),
    ].map((l) => l.textContent.trim());
    expect(labels).toEqual(['Cuba', 'Italy']);
    const first = groups[0] as HTMLElement;
    const labelId = first.getAttribute('aria-labelledby') ?? '';
    expect(el.shadowRoot?.getElementById(labelId)?.textContent).toContain(
      'Cuba',
    );
    expect(first.querySelectorAll('[role=option]')).toHaveLength(2);
  });

  it('keeps headers out of keyboard navigation', async () => {
    const el = await create(grouped);
    await press(el, 'ArrowDown');
    await press(el, 'ArrowDown');
    await press(el, 'Enter');
    expect(input(el).value).toBe('Cusco');
  });

  it('filters inside groups and drops empty ones', async () => {
    const el = await create(grouped);
    await type(el, 'mi');
    expect(el.shadowRoot?.querySelectorAll('[role=group]')).toHaveLength(1);
    expect(optionTexts(el)).toEqual(['Milan']);
  });
});

describe('war-autocomplete highlight', () => {
  it('marks the matching part of the label when enabled', async () => {
    const el = await create((e) => {
      e.highlight = true;
    });
    await type(el, 'ra');
    const marks = [
      ...(el.shadowRoot?.querySelectorAll('mark[part=match]') ?? []),
    ];
    expect(marks.map((m) => m.textContent)).toEqual(['ra']);
    expect(optionTexts(el)).toEqual(['Brazil']);
  });

  it('does not mark anything by default', async () => {
    const el = await create();
    await type(el, 'ra');
    expect(el.shadowRoot?.querySelector('mark')).toBeNull();
  });
});

describe('war-autocomplete virtual scroll', () => {
  const big = Array.from(
    { length: 100_000 },
    (_, i) => `Item ${String(i).padStart(6, '0')}`,
  );
  const setup = (e: WarAutocomplete): void => {
    e.options = big;
    e.virtualScroll = true;
    e.itemHeight = 32;
    e.listHeight = 320;
    e.overscan = 5;
  };
  const list = (el: WarAutocomplete): HTMLElement => {
    const node = el.shadowRoot?.querySelector<HTMLElement>('[role=listbox]');
    if (!node) throw new Error('no listbox');
    return node;
  };
  const scrollTo = async (el: WarAutocomplete, top: number): Promise<void> => {
    const node = list(el);
    node.scrollTop = top;
    node.dispatchEvent(new Event('scroll'));
    await el.updateComplete;
  };

  it('renders a bounded window for 100,000 options', async () => {
    const el = await create(setup);
    input(el).click();
    await el.updateComplete;
    const rendered =
      el.shadowRoot?.querySelectorAll('[role=option]').length ?? 0;
    expect(rendered).toBeGreaterThan(0);
    expect(rendered).toBeLessThanOrEqual(Math.ceil(320 / 32) + 2 * 5);
  });

  it('sets the spacer to the full list height', async () => {
    const el = await create(setup);
    input(el).click();
    await el.updateComplete;
    const spacer = el.shadowRoot?.querySelector<HTMLElement>('[part=spacer]');
    expect(spacer?.style.blockSize).toBe(`${100_000 * 32}px`);
  });

  it('exposes set size and position on options', async () => {
    const el = await create(setup);
    input(el).click();
    await el.updateComplete;
    const first = el.shadowRoot?.querySelector('[role=option]');
    expect(first?.getAttribute('aria-setsize')).toBe('100000');
    expect(first?.getAttribute('aria-posinset')).toBe('1');
  });

  it('renders the right labels after scrolling', async () => {
    const el = await create(setup);
    input(el).click();
    await el.updateComplete;
    await scrollTo(el, 50_000 * 32);
    const texts = [
      ...(el.shadowRoot?.querySelectorAll('[role=option]') ?? []),
    ].map((o) => o.textContent.trim());
    expect(texts).toContain('Item 050000');
    expect(texts.length).toBeLessThanOrEqual(Math.ceil(320 / 32) + 2 * 5);
  });

  it('emits war-virtual-range when the window changes', async () => {
    const ranges: { startIndex: number; endIndex: number }[] = [];
    const el = await create(setup);
    el.addEventListener('war-virtual-range', (e) =>
      ranges.push(
        (e as CustomEvent<{ startIndex: number; endIndex: number }>).detail,
      ),
    );
    input(el).click();
    await el.updateComplete;
    await scrollTo(el, 1000 * 32);
    expect(ranges.length).toBeGreaterThanOrEqual(2);
    expect(ranges.at(-1)?.startIndex).toBeGreaterThan(900);
  });

  it('keeps keyboard selection working at the end of the list', async () => {
    const el = await create(setup);
    await press(el, 'ArrowDown');
    await press(el, 'End');
    await press(el, 'Enter');
    expect(input(el).value).toBe('Item 099999');
  });
});

describe('war-autocomplete escape, blur and reset hooks', () => {
  it('reverts the text on the second Escape with escape-behavior="revert"', async () => {
    const el = await create((e) => {
      e.value = 'Brazil';
      e.escapeBehavior = 'revert';
    });
    await type(el, 'xx');
    await press(el, 'Escape');
    await press(el, 'Escape');
    expect(input(el).value).toBe('Brazil');
  });

  it('keeps typed text on blur with blur-behavior="keep"', async () => {
    const el = await create((e) => {
      e.value = 'Brazil';
      e.blurBehavior = 'keep';
    });
    await type(el, 'Bra');
    input(el).dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    await el.updateComplete;
    expect(input(el).value).toBe('Bra');
    expect(el.value).toBe('Brazil');
  });

  it('returns to the initial value on a form reset', async () => {
    const el = await create((e) => (e.value = 'Brazil'));
    el.value = 'Chile';
    await el.updateComplete;
    el.formResetCallback();
    await el.updateComplete;
    expect(el.value).toBe('Brazil');
    expect(input(el).value).toBe('Brazil');
  });
});

describe('WarAutocomplete matching options', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('startsWith only matches the beginning', async () => {
    const el = await create((e) => {
      e.matchMode = 'startsWith';
    });
    await type(el, 'ra');
    expect(optionTexts(el)).toEqual([]);
    await type(el, 'br');
    expect(optionTexts(el)).toEqual(['Brazil']);
  });

  it('caseSensitive distinguishes case', async () => {
    const el = await create((e) => {
      e.caseSensitive = true;
    });
    await type(el, 'bel');
    expect(optionTexts(el)).toEqual([]);
    await type(el, 'Bel');
    expect(optionTexts(el)).toEqual(['Belgium']);
  });

  it('maxResults cuts the list and keeps totalMatches', async () => {
    const el = await create((e) => {
      e.maxResults = 2;
    });
    await type(el, 'a');
    expect(optionTexts(el).length).toBe(2);
    expect(el.totalMatches).toBeGreaterThan(2);
  });

  it('filterFn replaces the matching', async () => {
    const el = await create((e) => {
      e.filterFn = (o) => o.label.endsWith('a');
    });
    await type(el, 'x');
    expect(optionTexts(el)).toEqual(['Austria', 'Canada']);
  });

  it('searchFields searches descriptions', async () => {
    const el = await create((e) => {
      e.options = [
        { id: 'a', name: 'Ada', role: 'Logician' },
        { id: 'b', name: 'Bob', role: 'Painter' },
      ];
      e.textField = 'name';
      e.valueField = 'id';
      e.descriptionField = 'role';
      e.searchFields = ['label', 'description'];
    });
    await type(el, 'paint');
    expect(optionTexts(el)).toEqual(['Bob']);
  });

  it('normalizer runs on query and options', async () => {
    const el = await create((e) => {
      e.options = ['Ørsted'];
      e.normalizer = (t: string) => t.replace(/ø/g, 'o');
    });
    await type(el, 'orsted');
    expect(optionTexts(el)).toEqual(['Ørsted']);
  });

  it('locale tr folds the dotted capital I', async () => {
    const el = await create((e) => {
      e.options = ['İstanbul'];
      e.locale = 'tr';
    });
    await type(el, 'istanbul');
    expect(optionTexts(el)).toEqual(['İstanbul']);
  });
});
