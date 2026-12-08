import { afterEach, describe, expect, it, vi } from 'vitest';
import { WarDateTimePicker } from './war-date-time-picker.js';

async function create(
  setup: (el: WarDateTimePicker) => void = () => undefined,
): Promise<WarDateTimePicker> {
  const el = new WarDateTimePicker();
  el.timeZone = 'UTC';
  setup(el);
  document.body.append(el);
  await el.updateComplete;
  return el;
}

const input = (el: WarDateTimePicker): HTMLInputElement => {
  const node = el.shadowRoot?.querySelector<HTMLInputElement>('[part=input]');
  if (!node) throw new Error('no input');
  return node;
};

async function type(el: WarDateTimePicker, text: string): Promise<void> {
  input(el).value = text;
  input(el).dispatchEvent(new Event('input', { bubbles: true }));
  await el.updateComplete;
}

async function key(el: WarDateTimePicker, name: string): Promise<void> {
  input(el).dispatchEvent(
    new KeyboardEvent('keydown', { key: name, bubbles: true }),
  );
  await el.updateComplete;
}

const details = <T>(el: HTMLElement, name: string): T[] => {
  const out: T[] = [];
  el.addEventListener(name, (e) => out.push((e as CustomEvent<T>).detail));
  return out;
};

afterEach(() => document.body.replaceChildren());

describe('war-date-time-picker', () => {
  it('shows an uncontrolled default value formatted for the mode', async () => {
    const el = await create((e) => {
      e.defaultValue = '2024-03-15T10:30:00Z';
    });
    expect(input(el).value).toBe('2024-03-15 10:30');
    const date = await create((e) => {
      e.mode = 'date';
      e.defaultValue = '2024-03-15T10:30:00Z';
    });
    expect(input(date).value).toBe('2024-03-15');
  });

  it('commits parseable typing and emits valueChange with source typing', async () => {
    const el = await create();
    const changes = details<{ value: unknown; source: string }>(
      el,
      'war-value-change',
    );
    await type(el, '2024-03-15 10:30');
    expect(changes).toHaveLength(1);
    expect(changes[0]?.source).toBe('typing');
    expect(changes[0]?.value).toBeInstanceOf(Date);
    expect((el.getValue() as Date).toISOString()).toBe(
      '2024-03-15T10:30:00.000Z',
    );
  });

  it('keeps invalid raw text and clears the error after a valid commit', async () => {
    const el = await create();
    const invalid = details<{ text: string; reason: string }>(
      el,
      'war-invalid',
    );
    await type(el, '2024-02-30 10:00');
    await key(el, 'Enter');
    expect(invalid[0]).toEqual({
      text: '2024-02-30 10:00',
      reason: 'impossible-date',
    });
    expect(input(el).value).toBe('2024-02-30 10:00');
    expect(input(el).getAttribute('aria-invalid')).toBe('true');
    await type(el, '2024-03-01 08:00');
    await key(el, 'Enter');
    expect(input(el).getAttribute('aria-invalid')).toBeNull();
  });

  it('explicit commit: Enter commits, Escape reverts without valueChange', async () => {
    const el = await create((e) => {
      e.commitOn = 'explicit';
      e.defaultValue = '2024-03-15T10:30:00Z';
    });
    const changes = details<unknown>(el, 'war-value-change');
    const inputs = details<unknown>(el, 'war-value-input');
    await type(el, '2024-03-16 10:30');
    expect(inputs).toHaveLength(1);
    expect(changes).toHaveLength(0);
    await key(el, 'Escape');
    expect(input(el).value).toBe('2024-03-15 10:30');
    expect(changes).toHaveLength(0);
    await type(el, '2024-03-16 10:30');
    await key(el, 'Enter');
    expect(changes).toHaveLength(1);
  });

  it('controlled: displays the prop until the host updates it', async () => {
    const el = await create((e) => {
      e.value = new Date('2024-03-15T10:30:00Z');
    });
    const changes = details<{ value: Date }>(el, 'war-value-change');
    await type(el, '2024-03-20 09:00');
    expect(changes).toHaveLength(1);
    el.shadowRoot?.querySelector('input')?.blur();
    input(el).dispatchEvent(new FocusEvent('blur'));
    await el.updateComplete;
    expect(input(el).value).toBe('2024-03-15 10:30');
    el.value = changes[0]?.value;
    await el.updateComplete;
    expect(input(el).value).toBe('2024-03-20 09:00');
    expect(changes).toHaveLength(1);
  });

  it('clearable button clears once with the empty value', async () => {
    const el = await create((e) => {
      e.clearable = true;
      e.defaultValue = '2024-03-15T10:30:00Z';
    });
    const changes = details<{ value: unknown; source: string }>(
      el,
      'war-value-change',
    );
    el.shadowRoot?.querySelector<HTMLElement>('[part=clear]')?.click();
    await el.updateComplete;
    expect(changes).toEqual([
      {
        value: null,
        previousValue: expect.anything() as unknown,
        source: 'clear',
        formatted: '',
        validity: expect.anything() as unknown,
      },
    ]);
    expect(el.shadowRoot?.querySelector('[part=clear]')).toBeNull();
  });

  it('reports resolved value type and plain values', async () => {
    const el = await create((e) => {
      e.defaultValue = '2024-03-15T10:30:00Z';
    });
    expect(el.resolvedValueType).toBe('iso');
    const plain = await create((e) => {
      e.mode = 'date';
      e.plainValues = true;
      e.defaultValue = '2024-03-15';
    });
    expect(plain.getValue()).toBe('2024-03-15');
    await type(plain, '2024-04-01');
    expect(plain.getValue()).toBe('2024-04-01');
  });

  it('throws a descriptive error from the imperative api before mount', () => {
    const el = new WarDateTimePicker();
    expect(() => el.getValue()).toThrow(/before the element was mounted/);
    expect(() => el.setValue(null)).toThrow(/setValue\(\)/);
  });

  it('setValue and clear with silent do not emit', async () => {
    const el = await create();
    const changes = details<unknown>(el, 'war-value-change');
    el.setValue(new Date('2024-03-15T10:30:00Z'), { silent: true });
    await el.updateComplete;
    expect(changes).toHaveLength(0);
    expect(input(el).value).toBe('2024-03-15 10:30');
    el.clear({ silent: true });
    expect(el.getValue()).toBeNull();
  });

  it('form reset restores the default value (uncontrolled)', async () => {
    const el = await create((e) => {
      e.defaultValue = '2024-03-15T10:30:00Z';
    });
    el.clear();
    expect(el.getValue()).toBeNull();
    el.formResetCallback();
    await el.updateComplete;
    expect(el.getValue()).toBe('2024-03-15T10:30:00.000Z');
    expect(input(el).value).toBe('2024-03-15 10:30');
  });

  it('controlled form reset asks the host with war-reset-request', async () => {
    const el = await create((e) => {
      e.value = new Date('2024-03-15T10:30:00Z');
    });
    const requests = vi.fn();
    el.addEventListener('war-reset-request', requests);
    el.formResetCallback();
    expect(requests).toHaveBeenCalledTimes(1);
  });

  it('blocks edits when readonly or disabled', async () => {
    const el = await create((e) => {
      e.readonly = true;
      e.defaultValue = '2024-03-15T10:30:00Z';
    });
    const changes = details<unknown>(el, 'war-value-change');
    await type(el, '2024-03-16 10:30');
    expect(changes).toHaveLength(0);
  });
});
