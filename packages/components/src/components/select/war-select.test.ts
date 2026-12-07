import { afterEach, describe, expect, it, vi } from 'vitest';
import { WarSelect, type WarSelectChangeDetail } from './war-select.js';

const fruit = [
  { value: 'apple', label: 'Apple' },
  { value: 'apricot', label: 'Apricot' },
  { value: 'banana', label: 'Banana', disabled: true },
  { value: 'cherry', label: 'Cherry' },
];

async function create(
  props: Partial<WarSelect> = {},
  attributes: Record<string, string> = {},
  parent: HTMLElement = document.body,
): Promise<WarSelect> {
  const el = new WarSelect();
  Object.assign(el, { options: fruit, ...props });
  for (const [name, value] of Object.entries(attributes))
    el.setAttribute(name, value);
  parent.append(el);
  await el.updateComplete;
  return el;
}

const part = (el: WarSelect, name: string): HTMLElement =>
  el.shadowRoot!.querySelector<HTMLElement>(`[part~=${name}]`)!;
const trigger = (el: WarSelect) => part(el, 'trigger') as HTMLButtonElement;
const options = (el: WarSelect) => [
  ...el.shadowRoot!.querySelectorAll<HTMLElement>('[role=option]'),
];
const active = (el: WarSelect) =>
  el.shadowRoot!.querySelector('[data-active]')?.textContent.trim();
const expanded = (el: WarSelect) =>
  trigger(el).getAttribute('aria-expanded') === 'true';
const text = (el: WarSelect) => trigger(el).querySelector('span')!.textContent;

async function press(el: WarSelect, ...keys: string[]): Promise<void> {
  for (const key of keys) {
    trigger(el).dispatchEvent(
      new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
    );
    await el.updateComplete;
  }
}
async function click(el: WarSelect, node: HTMLElement): Promise<void> {
  node.click();
  await el.updateComplete;
}
function changes(el: WarSelect): WarSelectChangeDetail[] {
  const seen: WarSelectChangeDetail[] = [];
  el.addEventListener('war-change', (event) =>
    seen.push((event as CustomEvent<WarSelectChangeDetail>).detail),
  );
  return seen;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('WarSelect', () => {
  it('SELE-A01-F03 follows the value property and reports user changes', async () => {
    const el = await create({ value: 'apple' });
    const seen = changes(el);
    el.value = 'apricot';
    await el.updateComplete;
    expect(text(el)).toBe('Apricot');
    expect(seen).toHaveLength(0);
    await click(el, trigger(el));
    await click(el, options(el)[3]!);
    expect(el.value).toBe('cherry');
    expect(seen[0]).toMatchObject({
      value: 'cherry',
      previousValue: 'apricot',
      source: 'pointer',
    });
  });

  it('SELE-A01-F05 shows the placeholder only while empty', async () => {
    const el = await create({ placeholder: 'Pick', value: null });
    expect(part(el, 'placeholder').textContent).toBe('Pick');
    expect(trigger(el).hasAttribute('data-empty')).toBe(true);
    expect(options(el)).toHaveLength(4);
    el.options = [{ value: null, label: 'Any' }, ...fruit];
    await el.updateComplete;
    expect(text(el)).toBe('Any');
  });

  it('SELE-A01-F07 maps value, label and key by property name', async () => {
    const el = await create({
      options: [{ id: 0, profile: { name: 'Zero' } }],
      optionValue: 'id',
      optionLabel: 'profile.name',
      optionKey: 'id',
    });
    const seen = changes(el);
    await click(el, trigger(el));
    await click(el, options(el)[0]!);
    expect(el.getValue()).toBe(0);
    expect(seen[0]!.value).toBe(0);
    expect(text(el)).toBe('Zero');
  });

  it('SELE-A04-F01 renders static objects and keeps the value across updates', async () => {
    const el = await create({ defaultValue: 'cherry' });
    expect(options(el).map((o) => o.textContent.trim())).toEqual([
      'Apple',
      'Apricot',
      'Banana',
      'Cherry',
    ]);
    el.options = [...fruit].reverse();
    await el.updateComplete;
    expect(text(el)).toBe('Cherry');
  });

  it('SELE-A04-F06 disables options through an accessor', async () => {
    const el = await create({
      optionDisabled: (option) =>
        (option as { value: string }).value === 'apple',
    });
    const seen = changes(el);
    await click(el, trigger(el));
    await click(el, options(el)[0]!);
    expect(options(el)[0]!.getAttribute('aria-disabled')).toBe('true');
    expect(active(el)).toBe('Apricot');
    expect(seen).toHaveLength(0);
  });

  it('SELE-A07-F01 renders groups with headers, nested or by field', async () => {
    const el = await create({
      options: [
        { label: 'Citrus', options: ['Lemon'] },
        { value: 'fig', label: 'Fig', group: 'Other' },
      ],
    });
    const groups = [...el.shadowRoot!.querySelectorAll('[role=group]')];
    expect(
      groups.map(
        (g) =>
          el.shadowRoot!.getElementById(g.getAttribute('aria-labelledby')!)!
            .textContent,
      ),
    ).toEqual(['Citrus', 'Other']);
    expect(options(el)).toHaveLength(2);
  });

  it('SELE-A11-F01 toggles the list from the trigger', async () => {
    const el = await create();
    await click(el, trigger(el));
    expect(expanded(el)).toBe(true);
    await click(el, trigger(el));
    expect(expanded(el)).toBe(false);
  });

  it('SELE-A11-F02 closes after a selection', async () => {
    const el = await create();
    await click(el, trigger(el));
    await click(el, options(el)[1]!);
    expect(expanded(el)).toBe(false);
    expect(text(el)).toBe('Apricot');
  });

  it('SELE-A11-F03 closes on outside pointer down', async () => {
    const el = await create();
    await click(el, trigger(el));
    document.body.dispatchEvent(
      new Event('pointerdown', { bubbles: true, composed: true }),
    );
    await el.updateComplete;
    expect(expanded(el)).toBe(false);
  });

  it('SELE-A11-F04 closes on Escape without changing', async () => {
    const el = await create();
    const seen = changes(el);
    const outer = vi.fn();
    document.body.addEventListener('keydown', outer);
    await press(el, 'ArrowDown', 'ArrowDown');
    outer.mockClear();
    await press(el, 'Escape');
    expect(expanded(el)).toBe(false);
    expect(seen).toHaveLength(0);
    expect(outer).not.toHaveBeenCalled();
    document.body.removeEventListener('keydown', outer);
  });

  it('SELE-A11-F05 returns focus to the trigger', async () => {
    const el = await create();
    await click(el, trigger(el));
    await click(el, options(el)[0]!);
    expect(el.shadowRoot!.activeElement).toBe(trigger(el));
  });

  it('SELE-A12-F01 opens from the keyboard', async () => {
    for (const key of ['ArrowDown', 'ArrowUp', 'Enter', ' ']) {
      const el = await create();
      await press(el, key);
      expect(expanded(el)).toBe(true);
    }
  });

  it('SELE-A12-F02 moves with arrows and skips disabled options', async () => {
    const el = await create();
    await press(el, 'ArrowDown', 'ArrowDown', 'ArrowDown');
    expect(active(el)).toBe('Cherry');
    await press(el, 'ArrowDown');
    expect(active(el)).toBe('Cherry');
    await press(el, 'ArrowUp');
    expect(active(el)).toBe('Apricot');
    expect(trigger(el).getAttribute('aria-activedescendant')).toBe(
      options(el)[1]!.id,
    );
  });

  it('SELE-A12-F04 selects with Enter and Space', async () => {
    const el = await create();
    const seen = changes(el);
    await press(el, 'ArrowDown', 'ArrowDown', 'Enter');
    expect(el.getValue()).toBe('apricot');
    await press(el, 'ArrowDown', 'ArrowDown', ' ');
    expect(el.getValue()).toBe('cherry');
    expect(seen.map((d) => d.source)).toEqual(['keyboard', 'keyboard']);
  });

  it('SELE-A12-F05 jumps with Home and End', async () => {
    const el = await create();
    await press(el, 'End');
    expect(active(el)).toBe('Cherry');
    await press(el, 'Home');
    expect(active(el)).toBe('Apple');
  });

  it('SELE-A12-F09 cycles with single character typeahead', async () => {
    vi.useFakeTimers();
    const el = await create();
    await press(el, 'a');
    expect(active(el)).toBe('Apple');
    await press(el, 'a');
    expect(active(el)).toBe('Apricot');
    await press(el, 'a');
    expect(active(el)).toBe('Apple');
    vi.advanceTimersByTime(600);
    await press(el, 'c');
    expect(active(el)).toBe('Cherry');
    vi.useRealTimers();
  });

  it('SELE-A13-F01 exposes a collapsed select-only combobox', async () => {
    const el = await create();
    expect(trigger(el).getAttribute('role')).toBe('combobox');
    expect(trigger(el).getAttribute('aria-haspopup')).toBe('listbox');
    expect(expanded(el)).toBe(false);
    expect(trigger(el).hasAttribute('aria-activedescendant')).toBe(false);
  });

  it('SELE-A13-F02 exposes listbox options with aria-selected', async () => {
    const el = await create({ defaultValue: 'apricot' });
    expect(part(el, 'listbox').getAttribute('role')).toBe('listbox');
    expect(options(el).map((o) => o.getAttribute('aria-selected'))).toEqual([
      'false',
      'true',
      'false',
      'false',
    ]);
  });

  it('SELE-A13-F03 names the combobox from label sources', async () => {
    const heading = document.createElement('h2');
    heading.id = 'heading';
    heading.textContent = 'From heading';
    document.body.append(heading);
    const name = (el: WarSelect) => trigger(el).getAttribute('aria-label');
    expect(name(await create({ label: 'Fruit' }))).toBe('Fruit');
    expect(name(await create({}, { 'aria-label': 'Host' }))).toBe('Host');
    expect(name(await create({}, { 'aria-labelledby': 'heading' }))).toBe(
      'From heading',
    );
  });

  it('SELE-A13-F04 wires helper text and external descriptions', async () => {
    const note = document.createElement('p');
    note.id = 'note';
    note.textContent = 'Note.';
    document.body.append(note);
    const el = await create(
      { hint: 'One only' },
      { 'aria-describedby': 'note' },
    );
    const id = trigger(el).getAttribute('aria-describedby')!;
    expect(el.shadowRoot!.getElementById(id)!.textContent.trim()).toBe(
      'Note. One only',
    );
  });

  it('SELE-A13-F05 marks errors with aria-invalid and aria-errormessage', async () => {
    const el = await create({ error: 'Required field' });
    const id = trigger(el).getAttribute('aria-errormessage')!;
    expect(trigger(el).getAttribute('aria-invalid')).toBe('true');
    expect(el.shadowRoot!.getElementById(id)!.textContent.trim()).toBe(
      'Required field',
    );
    el.error = '';
    await el.updateComplete;
    expect(trigger(el).hasAttribute('aria-invalid')).toBe(false);
  });

  it('SELE-A13-F06 exposes required, read-only and disabled', async () => {
    const el = await create({ required: true, readonly: true });
    expect(trigger(el).getAttribute('aria-required')).toBe('true');
    expect(trigger(el).getAttribute('aria-readonly')).toBe('true');
    await click(el, trigger(el));
    expect(expanded(el)).toBe(false);
    expect(options(el)[2]!.getAttribute('aria-disabled')).toBe('true');
  });

  it('SELE-A15-F01 submits, validates and resets in a native form', async () => {
    const setFormValue = vi.fn();
    const setValidity = vi.fn();
    // happy-dom has no ElementInternals, so provide a recording one.
    Object.defineProperty(HTMLElement.prototype, 'attachInternals', {
      configurable: true,
      value: () => ({ setFormValue, setValidity, labels: [] }),
    });
    const el = await create({ name: 'fruit', required: true });
    Reflect.deleteProperty(HTMLElement.prototype, 'attachInternals');
    expect(setFormValue).toHaveBeenLastCalledWith('');
    expect(setValidity.mock.lastCall?.[0]).toEqual({ valueMissing: true });
    await press(el, 'ArrowDown', 'Enter');
    expect(setFormValue).toHaveBeenLastCalledWith('apple');
    expect(setValidity).toHaveBeenLastCalledWith({});
    el.formResetCallback();
    await el.updateComplete;
    expect(el.getValue()).toBeNull();
    el.disabled = true;
    await el.updateComplete;
    expect(setFormValue).toHaveBeenLastCalledWith(null);
  });

  it('SELE-A16-F01 reflects the size scale', async () => {
    const el = await create();
    expect(el.getAttribute('size')).toBe('md');
    el.size = 'lg';
    await el.updateComplete;
    expect(el.getAttribute('size')).toBe('lg');
  });

  it('SELE-A16-F07 blocks interaction while disabled', async () => {
    const el = await create({ disabled: true });
    expect(trigger(el).disabled).toBe(true);
    await press(el, 'ArrowDown');
    expect(expanded(el)).toBe(false);
  });

  it('SELE-A17-F04 styles only through theme tokens', () => {
    const styles = String((WarSelect.styles as unknown[]).at(-1));
    expect(styles).toContain('var(--war-color-surface)');
    expect(styles).toContain('var(--war-color-on-surface)');
  });
});
