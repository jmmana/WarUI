import './autocomplete-feature-all.js';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { WarAutocomplete } from './war-autocomplete.js';

const fruits = ['Apple', 'Banana', 'Cherry', 'San Marino'];

async function create(
  setup: (el: WarAutocomplete) => void = () => undefined,
): Promise<WarAutocomplete> {
  const el = new WarAutocomplete();
  el.options = fruits;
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

describe('AUTO-A01-F04 controlled input text', () => {
  it('replaces the text silently without committing a value', async () => {
    const el = await create();
    const seen = vi.fn();
    el.addEventListener('war-input', seen);
    el.inputValue = 'restored query';
    await el.updateComplete;
    expect(input(el).value).toBe('restored query');
    expect(el.selectedValue).toBeNull();
    expect(seen).not.toHaveBeenCalled();
  });
  it('reads the input-value attribute', async () => {
    const el = await create();
    el.setAttribute('input-value', 'abc');
    await el.updateComplete;
    expect(el.inputValue).toBe('abc');
  });
});

describe('AUTO-A01-F05 default input text', () => {
  it('seeds the text on mount without a value', async () => {
    const el = await create((e) => {
      e.defaultInputValue = 'san';
    });
    expect(input(el).value).toBe('san');
    expect(el.selectedValue).toBeNull();
  });
  it('wins over the text of defaultValue', async () => {
    const el = await create((e) => {
      e.value = 'Apple';
      e.defaultInputValue = 'ap';
    });
    expect(input(el).value).toBe('ap');
  });
});

describe('AUTO-A01-F12 compareWith', () => {
  it('judges dirty state with the comparator', async () => {
    const el = await create((e) => {
      e.value = 'apple';
      e.compareWith = (a, b) =>
        String(a).toLowerCase() === String(b).toLowerCase();
    });
    expect(el.dirty).toBe(false);
  });
});

describe('AUTO-A01-F21 beforeValueChange', () => {
  it('vetoes a commit with preventDefault', async () => {
    const el = await create((e) => {
      e.beforeValueChange = (c) => {
        if (c.value === 'Banana') c.preventDefault();
      };
    });
    await type(el, 'Banana');
    await press(el, 'ArrowDown');
    await press(el, 'Enter');
    await new Promise((r) => setTimeout(r, 0));
    expect(el.selectedValue).toBeNull();
  });
  it('allows other values', async () => {
    const el = await create((e) => {
      e.beforeValueChange = () => true;
    });
    await type(el, 'Cherry');
    await press(el, 'ArrowDown');
    await press(el, 'Enter');
    await new Promise((r) => setTimeout(r, 0));
    expect(el.selectedValue).toBe('Cherry');
  });
});

describe('AUTO-A01-F22 parseInput', () => {
  it('trims and lowercases custom text, rejects empty', async () => {
    const el = await create((e) => {
      e.allowCustom = true;
      e.parseInput = (t) => (t.trim() ? t.trim().toLowerCase() : null);
    });
    await type(el, '  Zed@Mail.COM ');
    await press(el, 'Enter');
    expect(el.selectedValue).toBe('zed@mail.com');
  });
});

describe('AUTO-A01-F25 dirty and touched', () => {
  it('tracks dirty, touched and resets them', async () => {
    const el = await create((e) => {
      e.value = 'Apple';
    });
    const states: unknown[] = [];
    el.addEventListener('war-state-change', (e) =>
      states.push((e as CustomEvent).detail),
    );
    expect([el.dirty, el.touched, el.pristine]).toEqual([false, false, true]);
    input(el).dispatchEvent(
      new FocusEvent('focusout', { bubbles: true, composed: true }),
    );
    await el.updateComplete;
    expect(el.touched).toBe(true);
    el.markAsUntouched();
    expect(el.touched).toBe(false);
    expect(states.length).toBeGreaterThan(0);
  });
});

describe('AUTO-A01-F26 state restoration', () => {
  it('restores through deserializeValue', async () => {
    const el = await create((e) => {
      e.deserializeValue = (s) => s.toUpperCase();
    });
    el.formStateRestoreCallback('cherry');
    expect(el.selectedValue).toBe('CHERRY');
  });
});
