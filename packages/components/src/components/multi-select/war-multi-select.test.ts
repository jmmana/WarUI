import { afterEach, describe, expect, it, vi } from 'vitest';
import { WarMultiSelect } from './war-multi-select.js';

const countries = ['Austria', 'Belgium', 'Brazil', 'Canada', 'Chile'];

async function create(
  setup: (el: WarMultiSelect) => void = () => undefined,
): Promise<WarMultiSelect> {
  const el = new WarMultiSelect();
  el.options = countries;
  setup(el);
  document.body.append(el);
  await el.updateComplete;
  return el;
}

const input = (el: WarMultiSelect): HTMLInputElement => {
  const node = el.shadowRoot?.querySelector<HTMLInputElement>('[part=input]');
  if (!node) throw new Error('no input');
  return node;
};
const options = (el: WarMultiSelect): HTMLElement[] => [
  ...(el.shadowRoot?.querySelectorAll<HTMLElement>('[role=option]') ?? []),
];
const chips = (el: WarMultiSelect): string[] =>
  [...(el.shadowRoot?.querySelectorAll('[part=chip-label]') ?? [])].map((c) =>
    c.textContent.trim(),
  );

async function press(el: WarMultiSelect, key: string): Promise<void> {
  input(el).dispatchEvent(
    new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
  );
  await el.updateComplete;
}

async function type(el: WarMultiSelect, text: string): Promise<void> {
  const field = input(el);
  field.value = text;
  field.dispatchEvent(new Event('input', { bubbles: true }));
  await el.updateComplete;
}

afterEach(() => document.body.replaceChildren());

describe('war-multi-select', () => {
  it('renders a combobox with a multiselectable listbox', async () => {
    const el = await create();
    expect(input(el).getAttribute('role')).toBe('combobox');
    expect(input(el).getAttribute('aria-expanded')).toBe('false');
    const list = el.shadowRoot?.querySelector('[role=listbox]');
    expect(list?.getAttribute('aria-multiselectable')).toBe('true');
  });

  it('opens on click and lists all options', async () => {
    const el = await create();
    input(el).click();
    await el.updateComplete;
    expect(input(el).getAttribute('aria-expanded')).toBe('true');
    expect(options(el)).toHaveLength(5);
  });

  it('adds several values with clicks and shows chips', async () => {
    const el = await create();
    input(el).click();
    await el.updateComplete;
    options(el)[0]?.click();
    await el.updateComplete;
    options(el)[3]?.click();
    await el.updateComplete;
    expect(el.selectedValues).toEqual(['Austria', 'Canada']);
    expect(chips(el)).toEqual(['Austria', 'Canada']);
    expect(options(el)[0]?.getAttribute('aria-selected')).toBe('true');
  });

  it('toggles a value off when it is clicked again', async () => {
    const el = await create((e) => {
      e.value = ['Brazil'];
    });
    input(el).click();
    await el.updateComplete;
    options(el)[2]?.click();
    await el.updateComplete;
    expect(el.selectedValues).toEqual([]);
  });

  it('filters while typing', async () => {
    const el = await create();
    await type(el, 'br');
    expect(options(el).map((o) => o.textContent.trim())).toEqual(['Brazil']);
  });

  it('shows the no-results row', async () => {
    const el = await create();
    await type(el, 'zzz');
    expect(el.shadowRoot?.querySelector('[part=empty]')?.textContent).toContain(
      'No results',
    );
  });

  it('selects with the keyboard and keeps the list open', async () => {
    const el = await create();
    await press(el, 'ArrowDown');
    expect(input(el).getAttribute('aria-activedescendant')).not.toBeNull();
    await press(el, 'Enter');
    expect(el.selectedValues).toEqual(['Austria']);
    expect(input(el).getAttribute('aria-expanded')).toBe('true');
  });

  it('closes with Escape', async () => {
    const el = await create();
    await press(el, 'ArrowDown');
    await press(el, 'Escape');
    expect(input(el).getAttribute('aria-expanded')).toBe('false');
  });

  it('removes the last chip with Backspace on empty input', async () => {
    const el = await create((e) => {
      e.value = ['Austria', 'Chile'];
    });
    await press(el, 'Backspace');
    expect(el.selectedValues).toEqual(['Austria']);
  });

  it('removes a chip with its button', async () => {
    const el = await create((e) => {
      e.value = ['Austria', 'Chile'];
    });
    el.shadowRoot?.querySelector<HTMLElement>('[part=chip-remove]')?.click();
    await el.updateComplete;
    expect(el.selectedValues).toEqual(['Chile']);
  });

  it('respects max-selected and emits war-limit', async () => {
    const limit = vi.fn();
    const el = await create((e) => {
      e.maxSelected = 1;
    });
    el.addEventListener('war-limit', limit);
    el.select('Austria');
    el.select('Chile');
    expect(el.selectedValues).toEqual(['Austria']);
    expect(limit).toHaveBeenCalledTimes(1);
  });

  it('emits war-change with added and removed values', async () => {
    const changes: unknown[] = [];
    const el = await create();
    el.addEventListener('war-change', (e) =>
      changes.push((e as CustomEvent).detail),
    );
    el.select('Brazil');
    el.deselect('Brazil');
    expect(changes).toHaveLength(2);
    expect(changes[0]).toMatchObject({
      value: ['Brazil'],
      added: ['Brazil'],
      removed: [],
    });
    expect(changes[1]).toMatchObject({ value: [], removed: ['Brazil'] });
  });

  it('hides selected options when hide-selected is set', async () => {
    const el = await create((e) => {
      e.hideSelected = true;
      e.value = ['Austria'];
    });
    input(el).click();
    await el.updateComplete;
    expect(options(el)).toHaveLength(4);
  });

  it('supports object options', async () => {
    const el = await create((e) => {
      e.options = [
        { id: 1, name: 'One' },
        { id: 2, name: 'Two' },
      ];
      e.textField = 'name';
      e.valueField = 'id';
      e.value = [2];
    });
    expect(chips(el)).toEqual(['Two']);
  });

  it('does not change when disabled or readonly', async () => {
    const el = await create((e) => {
      e.readonly = true;
      e.value = ['Austria'];
    });
    input(el).click();
    await el.updateComplete;
    expect(input(el).getAttribute('aria-expanded')).toBe('false');
    expect(el.shadowRoot?.querySelector('[part=chip-remove]')).toBeNull();
  });

  it('clears and resets', async () => {
    const el = await create((e) => {
      e.value = ['Austria', 'Chile'];
    });
    expect(el.clear()).toBe(true);
    expect(el.selectedValues).toEqual([]);
    el.formResetCallback();
    expect(el.selectedValues).toEqual(['Austria', 'Chile']);
  });

  it('is registered', () => {
    expect(customElements.get('war-multi-select')).toBe(WarMultiSelect);
  });
});

describe('war-multi-select async, groups and highlight', () => {
  const settle = async (el: WarMultiSelect): Promise<void> => {
    for (let i = 0; i < 5; i++) {
      await new Promise((r) => setTimeout(r, 5));
      await el.updateComplete;
    }
  };

  it('loads options from dataSource and keeps chip labels after the list changes', async () => {
    const el = await create((e) => {
      e.options = [];
      e.debounce = 0;
      e.dataSource = ({ query }) =>
        countries.filter((c) =>
          c.toLowerCase().startsWith(query.toLowerCase()),
        );
    });
    await type(el, 'br');
    await settle(el);
    expect(options(el).map((o) => o.textContent.trim())).toEqual(['Brazil']);
    options(el)[0]?.click();
    await el.updateComplete;
    await type(el, 'ca');
    await settle(el);
    expect(options(el).map((o) => o.textContent.trim())).toEqual(['Canada']);
    expect(chips(el)).toEqual(['Brazil']);
  });

  it('shows the error text when the source fails', async () => {
    const el = await create((e) => {
      e.options = [];
      e.debounce = 0;
      e.dataSource = () => Promise.reject(new Error('boom'));
    });
    await type(el, 'a');
    await settle(el);
    expect(el.shadowRoot?.querySelector('[part~=error]')).not.toBeNull();
  });

  it('retries a failed load from the Retry button', async () => {
    let calls = 0;
    const el = await create((e) => {
      e.options = [];
      e.debounce = 0;
      e.dataSource = () => {
        calls++;
        return calls === 1
          ? Promise.reject(new Error('boom'))
          : Promise.resolve([]);
      };
    });
    await type(el, 'a');
    await settle(el);
    (el.shadowRoot?.querySelector('[part=retry]') as HTMLElement).click();
    await settle(el);
    expect(calls).toBeGreaterThan(1);
  });

  it('renders groups with labels', async () => {
    const el = await create((e) => {
      e.options = [
        { name: 'Lima', country: 'Cuba' },
        { name: 'Rome', country: 'Italy' },
      ];
      e.textField = 'name';
      e.valueField = 'name';
      e.groupBy = 'country';
    });
    input(el).click();
    await el.updateComplete;
    expect(el.shadowRoot?.querySelectorAll('[role=group]')).toHaveLength(2);
    expect(
      el.shadowRoot?.querySelector('[part=group-label]')?.textContent,
    ).toContain('Cuba');
  });

  it('highlights matches when enabled', async () => {
    const el = await create((e) => {
      e.highlight = true;
    });
    await type(el, 'ra');
    expect(el.shadowRoot?.querySelector('mark[part=match]')?.textContent).toBe(
      'ra',
    );
  });
});

describe('war-multi-select select all', () => {
  const bulkButton = (el: WarMultiSelect): HTMLElement | null =>
    el.shadowRoot?.querySelector<HTMLElement>('[part=bulk]') ?? null;

  it('has no button unless select-all is set', async () => {
    const el = await create();
    expect(bulkButton(el)).toBeNull();
  });

  it('selects every visible option, then clears them', async () => {
    const el = await create((e) => {
      e.selectAll = true;
    });
    await type(el, 'b');
    bulkButton(el)?.click();
    await el.updateComplete;
    expect(el.selectedValues).toEqual(['Belgium', 'Brazil']);
    expect(bulkButton(el)?.textContent).toContain('Clear all');
    bulkButton(el)?.click();
    await el.updateComplete;
    expect(el.selectedValues).toEqual([]);
  });

  it('respects max-selected', async () => {
    const el = await create((e) => {
      e.selectAll = true;
      e.maxSelected = 2;
    });
    bulkButton(el)?.click();
    await el.updateComplete;
    expect(el.selectedValues).toHaveLength(2);
  });
});

describe('war-multi-select allow-create', () => {
  it('creates a value from typed text with Enter', async () => {
    const created = vi.fn();
    const el = await create((e) => {
      e.allowCreate = true;
    });
    el.addEventListener('war-create', created);
    await type(el, 'Norway');
    await press(el, 'Enter');
    expect(el.selectedValues).toEqual(['Norway']);
    expect(chips(el)).toEqual(['Norway']);
    expect(input(el).value).toBe('');
    expect(created).toHaveBeenCalledTimes(1);
  });

  it('creates with a comma and ignores duplicates', async () => {
    const el = await create((e) => {
      e.allowCreate = true;
    });
    await type(el, 'Norway');
    await press(el, ',');
    await type(el, 'Norway');
    await press(el, ',');
    expect(el.selectedValues).toEqual(['Norway']);
  });

  it('reuses an existing option with the same label', async () => {
    const created = vi.fn();
    const el = await create((e) => {
      e.allowCreate = true;
    });
    el.addEventListener('war-create', created);
    await type(el, 'chile');
    await press(el, 'Enter');
    expect(el.selectedValues).toEqual(['Chile']);
    expect(created).not.toHaveBeenCalled();
  });

  it('does nothing without allow-create', async () => {
    const el = await create();
    await type(el, 'Norway');
    await press(el, 'Enter');
    expect(el.selectedValues).toEqual([]);
  });
});

describe('war-multi-select virtual scroll', () => {
  const big = Array.from(
    { length: 100_000 },
    (_, i) => `Item ${String(i).padStart(6, '0')}`,
  );
  const setup = (e: WarMultiSelect): void => {
    e.options = big;
    e.virtualScroll = true;
  };
  const scrollTo = async (el: WarMultiSelect, top: number): Promise<void> => {
    const node = el.shadowRoot?.querySelector<HTMLElement>('[role=listbox]');
    if (!node) throw new Error('no listbox');
    node.scrollTop = top;
    node.dispatchEvent(new Event('scroll'));
    await el.updateComplete;
  };

  it('renders a bounded window for 100,000 options', async () => {
    const el = await create(setup);
    input(el).click();
    await el.updateComplete;
    expect(options(el).length).toBeGreaterThan(0);
    expect(options(el).length).toBeLessThanOrEqual(Math.ceil(320 / 32) + 2 * 5);
    expect(options(el)[0]?.getAttribute('aria-setsize')).toBe('100000');
    expect(options(el)[0]?.getAttribute('aria-posinset')).toBe('1');
  });

  it('shows the right options after scrolling and selects one', async () => {
    const el = await create(setup);
    input(el).click();
    await el.updateComplete;
    await scrollTo(el, 70_000 * 32);
    const target = options(el).find((o) =>
      o.textContent.includes('Item 070000'),
    );
    expect(target).toBeDefined();
    target?.click();
    await el.updateComplete;
    expect(el.selectedValues).toEqual(['Item 070000']);
  });

  it('reveals the active option with the keyboard', async () => {
    const el = await create(setup);
    await press(el, 'ArrowDown');
    await press(el, 'End');
    await press(el, 'Enter');
    expect(el.selectedValues).toEqual(['Item 099999']);
  });
});

describe('war-multi-select chips and history', () => {
  const part = (el: WarMultiSelect, name: string) =>
    el.shadowRoot?.querySelector<HTMLElement>(`[part=${name}]`) ?? null;

  it('collapses extra chips into a +n more button and expands on click', async () => {
    const el = await create((e) => {
      e.value = ['Austria', 'Belgium', 'Brazil', 'Canada'];
      e.maxTagCount = 2;
    });
    expect(chips(el)).toEqual(['Austria', 'Belgium']);
    expect(part(el, 'overflow')?.textContent.trim()).toBe('+2 more');
    part(el, 'overflow')?.click();
    await el.updateComplete;
    expect(chips(el)).toHaveLength(4);
  });

  it('keeps locked values on clear and hides their remove button', async () => {
    const el = await create((e) => {
      e.value = ['Austria', 'Belgium'];
      e.lockedValues = ['Austria'];
      e.clearable = true;
    });
    expect(el.shadowRoot?.querySelectorAll('[part=chip-remove]')).toHaveLength(
      1,
    );
    part(el, 'clear')?.click();
    expect(el.selectedValues).toEqual(['Austria']);
  });

  it('lets a listener cancel a chip removal', async () => {
    const el = await create((e) => {
      e.value = ['Austria', 'Belgium'];
    });
    el.addEventListener('war-tag-remove', (e) => e.preventDefault());
    part(el, 'chip-remove')?.click();
    expect(el.selectedValues).toHaveLength(2);
  });

  it('reorders chips and undoes and redoes changes', async () => {
    const el = await create((e) => {
      e.value = ['Austria', 'Belgium', 'Brazil'];
      e.reorderable = true;
    });
    expect(el.moveValue(0, 2)).toBe(true);
    expect(el.selectedValues).toEqual(['Belgium', 'Brazil', 'Austria']);
    expect(el.undo()).toBe(true);
    expect(el.selectedValues).toEqual(['Austria', 'Belgium', 'Brazil']);
    expect(el.redo()).toBe(true);
    expect(el.selectedValues).toEqual(['Belgium', 'Brazil', 'Austria']);
  });

  it('inverts the visible selection and shows text and count modes', async () => {
    const el = await create((e) => {
      e.value = ['Austria'];
    });
    el.invert();
    expect(el.selectedValues).toHaveLength(4);
    el.displayMode = 'count';
    await el.updateComplete;
    expect(part(el, 'summary')?.textContent.trim()).toBe('4 selected');
    el.displayMode = 'text';
    await el.updateComplete;
    expect(part(el, 'summary')?.textContent).toContain('Belgium');
  });
});
