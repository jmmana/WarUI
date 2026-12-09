import { afterEach, expect, it, vi } from 'vitest';
import { autocompleteToken, diagnoseAutocomplete } from './text-box-assist.js';
import { collectTextBoxErrors } from './text-box-validation.js';
import { WarTextBox } from './war-text-box.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});

async function mount(
  properties: Partial<WarTextBox> = {},
  parent: HTMLElement = document.body,
) {
  const field = new WarTextBox();
  Object.assign(field, { label: 'Name', ...properties });
  parent.append(field);
  await field.updateComplete;
  const input = field.shadowRoot!.querySelector('input')!;
  const type = async (text: string) => {
    input.value = text;
    input.dispatchEvent(new Event('input'));
    await field.updateComplete;
  };
  const heard = (name: string) => {
    const spy = vi.fn();
    field.addEventListener(name, (event) => {
      spy((event as CustomEvent<{ value: string }>).detail.value);
    });
    return spy;
  };
  return { field, input, type, heard };
}

it('debounces, throttles, flushes and cancels', async () => {
  const { field, type, heard } = await mount({
    debounceMs: 100,
    throttleMs: 100,
  });
  const debounced = heard('war-debounced-value-change');
  const throttled = heard('war-throttled-value-change');
  vi.useFakeTimers();
  await type('a');
  await type('ab');
  expect(throttled.mock.calls).toEqual([['a']]);
  vi.advanceTimersByTime(100);
  expect(debounced.mock.calls).toEqual([['ab']]);
  expect(throttled.mock.calls).toEqual([['a'], ['ab']]);
  await type('abc');
  expect(field.hasPending).toBe(true);
  field.flushPending();
  expect(debounced).toHaveBeenLastCalledWith('abc');
  await type('abcd');
  field.remove();
  vi.advanceTimersByTime(500);
  expect(debounced).toHaveBeenCalledTimes(2);
});

it('does not touch the DOM when props are set to the same value', async () => {
  const { field } = await mount({ helperText: 'Hint' });
  const seen: MutationRecord[] = [];
  const observer = new MutationObserver((records) => seen.push(...records));
  observer.observe(field.shadowRoot!, {
    subtree: true,
    childList: true,
    characterData: true,
  });
  field.helperText = 'Hint';
  await field.updateComplete;
  expect(seen).toHaveLength(0);
  observer.disconnect();
});

it('shows severities and every error', async () => {
  const { field, type } = await mount({
    messageDisplay: 'all',
    validationTrigger: 'input',
    rules: [
      { check: (v) => (v.length < 3 ? 'Too short' : '') },
      { check: (v) => (/\d/.test(v) ? '' : 'Needs a digit') },
      { check: () => 'Weak', severity: 'warning' },
    ],
  });
  await type('a');
  expect(field.shadowRoot!.querySelectorAll('li')).toHaveLength(2);
  expect(field.validationState).toBe('error');
  await type('abc1');
  expect(field.validity.valid).toBe(true);
  expect(field.validationState).toBe('warning');
});

it('debounces async validation and drops superseded results', async () => {
  const signals: AbortSignal[] = [];
  const { field, type } = await mount({
    asyncDebounce: 50,
    asyncValidator: (value, signal) => {
      signals.push(signal);
      return new Promise((resolve) =>
        setTimeout(() => resolve(value === 'taken' ? 'Taken' : ''), 100),
      );
    },
  });
  vi.useFakeTimers();
  await type('taken');
  expect(signals).toHaveLength(0);
  await vi.advanceTimersByTimeAsync(60);
  await type('free');
  expect(signals[0]!.aborted).toBe(true);
  await vi.advanceTimersByTimeAsync(200);
  expect(field.validity.valid).toBe(true);
  await type('taken');
  await vi.advanceTimersByTimeAsync(200);
  expect(field.validationMessage).toBe('Taken');
});

it('revalidates dependants and summarizes errors in order', async () => {
  const form = document.createElement('form');
  document.body.append(form);
  const first = await mount({ name: 'password', label: 'Password' }, form);
  const second = await mount(
    {
      name: 'confirm',
      label: 'Confirm',
      dependsOn: 'password',
      rules: [{ check: (v, of) => (v === of('password') ? '' : 'Differs') }],
    },
    form,
  );
  await second.type('abc');
  expect(second.field.validity.valid).toBe(false);
  expect(collectTextBoxErrors(form).map((e) => e.label)).toEqual(['Confirm']);
  await first.type('abc');
  expect(collectTextBoxErrors(form)).toEqual([]);
});

it('applies purpose presets, delegated ARIA, test ids and key hooks', async () => {
  const { field, input } = await mount({
    purpose: 'one-time-code',
    testId: 'otp',
    beforeKey: (event) => event.key === 'ArrowDown',
    ariaDelegate: { role: 'combobox', 'aria-expanded': 'false' },
  });
  expect(input.getAttribute('autocomplete')).toBe('one-time-code');
  expect(input.getAttribute('role')).toBe('combobox');
  expect(input.getAttribute('data-testid')).toBe('otp-input');
  const key = new KeyboardEvent('keydown', {
    key: 'ArrowDown',
    cancelable: true,
  });
  input.dispatchEvent(key);
  expect(key.defaultPrevented).toBe(true);
  field.getInputAdapter().setValue('123');
  expect(field.value).toBe('123');
});

it('accepts the inline hint and loads async suggestions', async () => {
  const { field, input, type } = await mount({
    inlineHint: 'hello world',
    suggestionProvider: (query) => Promise.resolve([`${query}!`]),
  });
  await type('hello');
  expect(field.suggestions).toEqual(['hello!']);
  input.setSelectionRange(5, 5);
  input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab' }));
  expect(field.value).toBe('hello world');
});

it('syncs an autofilled value', async () => {
  const { field, input, heard } = await mount({ detectAutofill: true });
  const filled = heard('war-autofill');
  input.value = 'ada';
  const event = new Event('animationstart');
  Object.assign(event, { animationName: 'war-autofill-start' });
  input.dispatchEvent(event);
  expect(filled).toHaveBeenCalledWith('ada');
  expect(field.hasAttribute('data-autofilled')).toBe(true);
});

it('builds and diagnoses autocomplete values', () => {
  expect(
    autocompleteToken({ field: 'email', section: 'a', contact: 'work' }),
  ).toBe('section-a work email');
  expect(
    diagnoseAutocomplete({
      type: 'password',
      autocomplete: '',
      name: '',
      suggestions: false,
    }),
  ).toHaveLength(1);
});
