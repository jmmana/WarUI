import { describe, expect, test, vi } from 'vitest';
import {
  ValueModel,
  type EmptyValue,
  type ValueModelOptions,
} from './index.js';

interface City {
  id: number;
  name: string;
}
const paris: City = { id: 1, name: 'Paris' };
const berlin: City = { id: 2, name: 'Berlin' };

function setup<T = string>(options: ValueModelOptions<NoInfer<T>> = {}) {
  const values: [T | EmptyValue, string][] = [];
  const texts: [string, string][] = [];
  const warnings: string[] = [];
  const model = new ValueModel<T>({
    ...options,
    onValueChange: (value, { reason }) => values.push([value, reason]),
    onInputValueChange: (text, { reason }) => texts.push([text, reason]),
    onWarn: (message) => warnings.push(message),
  });
  return { model, values, texts, warnings };
}

describe('A01-F01 uncontrolled with default value', () => {
  test('renders the default label on mount without emitting', () => {
    const { model, values, texts } = setup({ defaultValue: 'Germany' });
    expect(model.inputValue).toBe('Germany');
    expect(model.value).toBe('Germany');
    expect(values).toEqual([]);
    expect(texts).toEqual([]);
  });

  test('is empty with a null value when there is no default', () => {
    const { model } = setup();
    expect(model.inputValue).toBe('');
    expect(model.value).toBeNull();
  });

  test('ignores defaultValue after mount', () => {
    const { model } = setup({ defaultValue: 'Germany' });
    model.update({ onWarn: () => {} });
    expect(model.value).toBe('Germany');
  });

  test('emits valueChange exactly once on selection', () => {
    const { model, values } = setup({ defaultValue: 'Germany' });
    model.select('Japan');
    expect(values).toEqual([['Japan', 'select']]);
    expect(model.value).toBe('Japan');
    expect(model.inputValue).toBe('Japan');
  });

  test('keeps a default that is not in any option list', () => {
    const { model } = setup({ defaultValue: 'Atlantis' });
    expect(model.inputValue).toBe('Atlantis');
  });

  test('treats an explicit null default as empty', () => {
    expect(setup({ defaultValue: null }).model.value).toBeNull();
  });
});

describe('A01-F02 controlled value', () => {
  test('always reflects the value prop and does not emit for external updates', () => {
    const { model, values, texts } = setup({ value: 'Apple' });
    expect(model.isValueControlled).toBe(true);
    model.update({ value: 'Banana' });
    expect(model.value).toBe('Banana');
    expect(model.inputValue).toBe('Banana');
    model.update({ value: null });
    expect(model.inputValue).toBe('');
    expect(values).toEqual([]);
    expect(texts).toEqual([]);
  });

  test('emits for user commits even when the parent ignores them, then reverts the text', () => {
    const { model, values, texts } = setup({ value: 'Apple' });
    model.select('Banana');
    expect(values).toEqual([['Banana', 'select']]);
    expect(model.value).toBe('Apple');
    expect(model.inputValue).toBe('Apple');
    expect(texts).toEqual([]);
  });

  test('reverts typed text when the parent ignores a selection', () => {
    const { model, texts } = setup({ value: 'Apple' });
    model.input('Ban');
    model.select('Banana');
    expect(texts).toEqual([
      ['Ban', 'input'],
      ['Apple', 'revert'],
    ]);
  });

  test('applies a change the parent accepts synchronously', () => {
    const calls: string[] = [];
    const model = new ValueModel<string>({
      value: 'Apple',
      onValueChange: (value) => {
        calls.push(String(value));
        model.update({ value });
      },
    });
    model.select('Banana');
    expect(calls).toEqual(['Banana']);
    expect(model.value).toBe('Banana');
    expect(model.inputValue).toBe('Banana');
  });

  test('leaving controlled mode keeps the last value', () => {
    const { model } = setup({ value: 'Apple' });
    model.update({ value: 'Banana' });
    model.update({ value: undefined });
    expect(model.isValueControlled).toBe(false);
    expect(model.value).toBe('Banana');
  });

  test('handles rapid successive external updates', () => {
    const { model } = setup({ value: 'a' });
    for (const v of ['b', 'c', 'd']) model.update({ value: v });
    expect(model.inputValue).toBe('d');
  });
});

describe('A01-F03 input text separate from value', () => {
  test('typing emits only inputValueChange with reason input', () => {
    const { model, values, texts } = setup({ defaultValue: 'Paris' });
    model.input('Ber');
    expect(texts).toEqual([['Ber', 'input']]);
    expect(values).toEqual([]);
    expect(model.value).toBe('Paris');
    expect(model.hasUncommittedText).toBe(true);
  });

  test('commit sets the label as text with reason commit and one valueChange', () => {
    const { model, values, texts } = setup({ defaultValue: 'Paris' });
    model.input('Ber');
    model.select('Berlin');
    expect(values).toEqual([['Berlin', 'select']]);
    expect(texts).toEqual([
      ['Ber', 'input'],
      ['Berlin', 'commit'],
    ]);
    expect(model.hasUncommittedText).toBe(false);
  });

  test('selecting the already committed value emits no valueChange but resets the text', () => {
    const { model, values, texts } = setup({ defaultValue: 'Paris' });
    model.input('Par');
    model.select('Paris');
    expect(values).toEqual([]);
    expect(texts.at(-1)).toEqual(['Paris', 'commit']);
  });

  test('IME composition emits nothing until it ends, then exactly one event', () => {
    const { model, texts } = setup();
    model.compositionStart();
    model.input('に');
    model.input('にほ');
    expect(texts).toEqual([]);
    expect(model.isComposing).toBe(true);
    model.compositionEnd('日本');
    expect(texts).toEqual([['日本', 'input']]);
    expect(model.isComposing).toBe(false);
  });

  test('pasting text equal to an option label does not commit by itself', () => {
    const { model, values } = setup({ defaultValue: 'Paris' });
    model.input('Berlin');
    expect(values).toEqual([]);
  });

  test('notifies subscribers and supports unsubscribe', () => {
    const { model } = setup();
    const listener = vi.fn();
    const off = model.subscribe(listener);
    model.input('a');
    off();
    model.input('ab');
    expect(listener).toHaveBeenCalledTimes(1);
  });
});

describe('A01-F04 controlled input text', () => {
  test('rendered text equals the prop and typing only emits', () => {
    const { model, texts } = setup({ inputValue: 'lon', value: 'London' });
    expect(model.inputValue).toBe('lon');
    model.input('lond');
    expect(texts).toEqual([['lond', 'input']]);
    expect(model.inputValue).toBe('lon');
    model.update({ inputValue: 'lond' });
    expect(model.inputValue).toBe('lond');
  });

  test('supports a parent text transform and a frozen parent', () => {
    const upper = new ValueModel<string>({
      inputValue: '',
      onInputValueChange: (text) =>
        upper.update({ inputValue: text.toUpperCase() }),
    });
    upper.input('abc');
    expect(upper.inputValue).toBe('ABC');
    const { model: frozen } = setup({ inputValue: 'fixed' });
    frozen.input('x');
    expect(frozen.inputValue).toBe('fixed');
  });

  test('changing the controlled text never changes the committed value', () => {
    const { model, values } = setup({ inputValue: 'a', defaultValue: 'Paris' });
    model.update({ inputValue: 'zzz' });
    expect(model.value).toBe('Paris');
    expect(values).toEqual([]);
  });

  test('does not apply text events while composing', () => {
    const { model, texts } = setup({ inputValue: 'a' });
    model.compositionStart();
    model.update({ inputValue: 'b' });
    expect(model.inputValue).toBe('b');
    expect(texts).toEqual([]);
  });
});

describe('A01-F05 default input text', () => {
  test('seeds text without committing a value', () => {
    const { model, values } = setup({ defaultInputValue: 'san' });
    expect(model.inputValue).toBe('san');
    expect(model.value).toBeNull();
    expect(values).toEqual([]);
  });

  test('defaultInputValue wins for the text when defaultValue is also set', () => {
    const { model } = setup({ defaultInputValue: 'san', defaultValue: 'Oslo' });
    expect(model.inputValue).toBe('san');
    expect(model.value).toBe('Oslo');
  });

  test('empty and whitespace defaults are honoured as given', () => {
    expect(
      setup({ defaultInputValue: '', defaultValue: 'Oslo' }).model.inputValue,
    ).toBe('');
    expect(setup({ defaultInputValue: '  ' }).model.inputValue).toBe('  ');
  });

  test('emits no events on mount', () => {
    const { texts, values } = setup({ defaultInputValue: 'x' });
    expect(texts).toEqual([]);
    expect(values).toEqual([]);
  });
});

describe('A01-F06 display text mapping', () => {
  const getOptionLabel = (c: City) => c.name;

  test('committed text equals getOptionLabel(value)', () => {
    const { model } = setup<City>({ defaultValue: paris, getOptionLabel });
    expect(model.inputValue).toBe('Paris');
    expect(model.labelOf(berlin)).toBe('Berlin');
  });

  test('changing the label function re-renders text without events', () => {
    const { model, values, texts } = setup<City>({
      defaultValue: paris,
      getOptionLabel,
    });
    model.update({ getOptionLabel: (c) => `${c.id}: ${c.name}` });
    expect(model.inputValue).toBe('1: Paris');
    expect(model.value).toBe(paris);
    expect(values).toEqual([]);
    expect(texts).toEqual([]);
  });

  test('keeps typed text when the label format changes mid-typing', () => {
    const { model } = setup<City>({ defaultValue: paris, getOptionLabel });
    model.input('Ber');
    model.update({ getOptionLabel: (c) => c.name.toUpperCase() });
    expect(model.inputValue).toBe('Ber');
  });

  test('coerces a non-string label and warns once', () => {
    const { model, warnings } = setup<City>({
      defaultValue: paris,
      getOptionLabel: ((c: City) => c.id) as unknown as (c: City) => string,
    });
    expect(model.inputValue).toBe('1');
    model.labelOf(berlin);
    expect(warnings).toHaveLength(1);
  });

  test('contains a throwing label function and an empty label', () => {
    const { model, warnings } = setup<City>({
      defaultValue: paris,
      getOptionLabel: () => {
        throw new Error('boom');
      },
    });
    expect(model.inputValue).toBe('');
    expect(warnings).toHaveLength(1);
    expect(
      setup<City>({ defaultValue: paris, getOptionLabel: () => '' }).model
        .inputValue,
    ).toBe('');
  });

  test('null or undefined labels become empty text', () => {
    const { model } = setup<City>({
      defaultValue: paris,
      getOptionLabel: (() => undefined) as unknown as (c: City) => string,
    });
    expect(model.inputValue).toBe('');
  });

  test('compares object values with the identity default and a custom comparator', () => {
    const copy = { ...paris };
    const strict = setup<City>({ defaultValue: paris, getOptionLabel });
    strict.model.select(copy);
    expect(strict.values).toHaveLength(1);
    const loose = setup<City>({
      defaultValue: paris,
      getOptionLabel,
      compareWith: (a, b) => a.id === b.id,
    });
    loose.model.select(copy);
    expect(loose.values).toHaveLength(0);
  });
});

describe('A01-F07 strict vs free text', () => {
  test('strict mode: Enter without a highlighted option commits nothing', () => {
    const { model, values } = setup({ defaultValue: 'Apple' });
    model.input('Mango');
    expect(model.commitText()).toBe('none');
    expect(values).toEqual([]);
    expect(model.value).toBe('Apple');
    expect(model.pendingCustomText).toBeNull();
  });

  test('free mode commits createCustomValue(text) with reason custom', () => {
    const { model, values, texts } = setup<
      string | { label: string; isNew: boolean }
    >({
      allowCustomValue: true,
      createCustomValue: (label) => ({ label, isNew: true }),
      getOptionLabel: (v) => (typeof v === 'string' ? v : v.label),
    });
    model.input('Mango');
    expect(model.pendingCustomText).toBe('Mango');
    expect(model.commitText()).toBe('custom');
    expect(values).toEqual([[{ label: 'Mango', isNew: true }, 'custom']]);
    expect(texts).toEqual([['Mango', 'input']]);
    expect(model.inputValue).toBe('Mango');
  });

  test('free mode defaults to the raw trimmed string', () => {
    const { model, values } = setup({ allowCustomValue: true });
    model.input('  Mango ');
    model.commitText();
    expect(values).toEqual([['Mango', 'custom']]);
    expect(model.inputValue).toBe('Mango');
  });

  test('empty and whitespace-only text never creates a value', () => {
    const { model, values } = setup({ allowCustomValue: true });
    expect(model.commitText()).toBe('none');
    model.input('   ');
    expect(model.commitText()).toBe('none');
    expect(values).toEqual([]);
  });

  test('exact label match resolves to the option; a case difference becomes custom', () => {
    const options = ['Apple', 'Pear'];
    const { model, values } = setup({
      allowCustomValue: true,
      findOptionByLabel: (text) => options.find((o) => o === text),
    });
    model.input('Apple');
    expect(model.commitText()).toBe('select');
    model.input('pear');
    expect(model.commitText()).toBe('custom');
    expect(values).toEqual([
      ['Apple', 'select'],
      ['pear', 'custom'],
    ]);
  });
});

describe('A01-F08 blur behaviour', () => {
  const withOslo = (extra: ValueModelOptions<string> = {}) =>
    setup({ defaultValue: 'Oslo', ...extra });

  test('revert restores the committed label', () => {
    const { model, texts, values } = withOslo({ blurBehavior: 'revert' });
    model.input('Os');
    model.blur();
    expect(model.inputValue).toBe('Oslo');
    expect(texts.at(-1)).toEqual(['Oslo', 'revert']);
    expect(values).toEqual([]);
  });

  test('revert is the default', () => {
    const { model } = withOslo();
    model.input('Os');
    model.blur();
    expect(model.inputValue).toBe('Oslo');
  });

  test('keep leaves the text and flags the mismatch', () => {
    const { model, values } = withOslo({ blurBehavior: 'keep' });
    model.input('Os');
    model.blur();
    expect(model.inputValue).toBe('Os');
    expect(model.value).toBe('Oslo');
    expect(model.hasUncommittedText).toBe(true);
    expect(values).toEqual([]);
  });

  test('commit stores the text as a custom value when allowed', () => {
    const { model, values } = withOslo({
      blurBehavior: 'commit',
      allowCustomValue: true,
    });
    model.input('Os');
    model.blur();
    expect(values).toEqual([['Os', 'custom']]);
    expect(model.value).toBe('Os');
  });

  test('commit falls back to revert with one warning when custom values are not allowed', () => {
    const { model, warnings, values } = withOslo({ blurBehavior: 'commit' });
    model.input('Os');
    model.blur();
    model.input('Os');
    model.blur();
    expect(model.inputValue).toBe('Oslo');
    expect(values).toEqual([]);
    expect(warnings).toHaveLength(1);
  });

  test('commit with blank text reverts', () => {
    const { model, values } = withOslo({
      blurBehavior: 'commit',
      allowCustomValue: true,
    });
    model.input('  ');
    model.blur();
    expect(model.inputValue).toBe('Oslo');
    expect(values).toEqual([]);
  });

  test('commit resolves an exact label match as an option', () => {
    const { model, values } = withOslo({
      blurBehavior: 'commit',
      allowCustomValue: true,
      findOptionByLabel: (t) => (t === 'Bergen' ? 'Bergen' : undefined),
    });
    model.input('Bergen');
    model.blur();
    expect(values).toEqual([['Bergen', 'select']]);
  });

  test('clear empties value and text', () => {
    const { model, values, texts } = withOslo({ blurBehavior: 'clear' });
    model.input('Os');
    model.blur();
    expect(model.value).toBeNull();
    expect(model.inputValue).toBe('');
    expect(values).toEqual([[null, 'clear']]);
    expect(texts.at(-1)).toEqual(['', 'clear']);
  });

  test('window blur and option-click blur never apply the behaviour', () => {
    const { model, values } = withOslo({ blurBehavior: 'clear' });
    model.input('Os');
    model.blur('window');
    model.blur('option-click');
    expect(model.inputValue).toBe('Os');
    expect(values).toEqual([]);
  });

  test('blur with text that already matches the committed label does nothing', () => {
    const { model, values, texts } = withOslo({ blurBehavior: 'clear' });
    model.blur();
    expect(model.value).toBe('Oslo');
    expect(values).toEqual([]);
    expect(texts).toEqual([]);
  });

  test('blur during composition is ignored', () => {
    const { model } = withOslo({ blurBehavior: 'revert' });
    model.compositionStart();
    model.blur();
    expect(model.isComposing).toBe(true);
  });

  test('clear on blur reverts when a controlled parent ignores it', () => {
    const { model, values } = setup({ value: 'Oslo', blurBehavior: 'clear' });
    model.input('Os');
    model.blur();
    expect(values).toEqual([[null, 'clear']]);
    expect(model.inputValue).toBe('Oslo');
  });
});

describe('A01-F09 clear', () => {
  test('clear empties value and text and emits reason clear once', () => {
    const cleared = vi.fn();
    const { model, values, texts } = setup({
      defaultValue: 'Rome',
      onCleared: cleared,
    });
    expect(model.clear()).toBe(true);
    expect(values).toEqual([[null, 'clear']]);
    expect(texts).toEqual([['', 'clear']]);
    expect(cleared).toHaveBeenCalledWith({ hadValue: true });
    expect(model.value).toBeNull();
  });

  test('emits valueChange only when the value was non-empty', () => {
    const { model, values, texts } = setup();
    model.input('abc');
    model.clear();
    expect(values).toEqual([]);
    expect(texts.at(-1)).toEqual(['', 'clear']);
    expect(model.clear()).toBe(false);
  });

  test('the button is visible only when clearable, interactive and not empty', () => {
    const base = { clearable: true };
    expect(setup(base).model.showClearButton).toBe(false);
    expect(setup({ ...base, defaultValue: 'Rome' }).model.showClearButton).toBe(
      true,
    );
    const typed = setup(base).model;
    typed.input('x');
    expect(typed.showClearButton).toBe(true);
    expect(setup({ defaultValue: 'Rome' }).model.showClearButton).toBe(false);
    expect(
      setup({ ...base, defaultValue: 'Rome', readOnly: true }).model
        .showClearButton,
    ).toBe(false);
    expect(
      setup({ ...base, defaultValue: 'Rome', disabled: true }).model
        .showClearButton,
    ).toBe(false);
  });

  test('a controlled parent that ignores the clear gets its text back', () => {
    const { model, values, texts } = setup({ value: 'Rome' });
    model.clear();
    expect(values).toEqual([[null, 'clear']]);
    expect(model.value).toBe('Rome');
    expect(texts).toEqual([]);
  });

  test('is blocked while read-only or disabled', () => {
    expect(setup({ defaultValue: 'Rome', readOnly: true }).model.clear()).toBe(
      false,
    );
    expect(setup({ defaultValue: 'Rome', disabled: true }).model.clear()).toBe(
      false,
    );
  });
});

describe('A01-F10 escape policy', () => {
  const lima = (escapeBehavior: 'close-only' | 'revert' | 'clear') => {
    const ctx = setup({ defaultValue: 'Lima', escapeBehavior });
    ctx.model.input('Li');
    return ctx;
  };

  test('with the listbox open, Escape closes and never changes the value', () => {
    const { model, values } = lima('clear');
    expect(model.escape(true)).toBe('closed');
    expect(model.value).toBe('Lima');
    expect(values).toEqual([]);
  });

  test('second Escape: close-only does nothing', () => {
    const { model } = lima('close-only');
    expect(model.escape(false)).toBe('none');
    expect(model.inputValue).toBe('Li');
  });

  test('second Escape: revert restores the committed label', () => {
    const { model } = lima('revert');
    expect(model.escape(false)).toBe('reverted');
    expect(model.inputValue).toBe('Lima');
    expect(model.escape(false)).toBe('none');
  });

  test('second Escape: clear empties the value', () => {
    const { model, values } = lima('clear');
    expect(model.escape(false)).toBe('cleared');
    expect(values).toEqual([[null, 'clear']]);
  });

  test('Escape during IME composition is ignored', () => {
    const { model } = lima('clear');
    model.compositionStart();
    expect(model.escape(true)).toBe('ignored');
    expect(model.escape(false)).toBe('ignored');
  });

  test('revert and clear do nothing while read-only', () => {
    expect(
      setup({
        defaultValue: 'Lima',
        readOnly: true,
        escapeBehavior: 'clear',
      }).model.escape(false),
    ).toBe('none');
    expect(
      setup({
        defaultValue: 'Lima',
        readOnly: true,
        escapeBehavior: 'revert',
      }).model.escape(false),
    ).toBe('none');
  });
});

describe('A01-F11 empty value', () => {
  test.each([null, undefined, ''] as const)(
    'clear emits the configured empty value %j',
    (emptyValue) => {
      const { model, values } = setup({ defaultValue: 'Kyiv', emptyValue });
      model.clear();
      expect(values).toEqual([[emptyValue, 'clear']]);
      expect(model.outputValue).toBe(emptyValue);
    },
  );

  test('incoming null and empty string are both empty for display', () => {
    expect(
      setup({ value: null, defaultInputValue: undefined }).model.inputValue,
    ).toBe('');
    expect(setup({ value: '' }).model.value).toBeNull();
    expect(setup({ value: '' }).model.isValueControlled).toBe(true);
  });

  test('0 and false are real values, not empty', () => {
    const zero = setup<number>({ value: 0 }).model;
    expect(zero.value).toBe(0);
    expect(zero.inputValue).toBe('0');
    const no = setup<boolean>({ defaultValue: false }).model;
    expect(no.value).toBe(false);
    expect(no.inputValue).toBe('false');
  });

  test('NaN is kept as a value', () => {
    expect(Number.isNaN(setup<number>({ defaultValue: NaN }).model.value)).toBe(
      true,
    );
  });

  test('emptyValue undefined in controlled mode warns', () => {
    const { warnings } = setup({ value: 'x', emptyValue: undefined });
    expect(warnings).toHaveLength(1);
  });
});

describe('A01-F12 compareWith', () => {
  const byId = (a: City, b: City) => a.id === b.id;
  const label = (c: City) => c.name;

  test('is called with (option, value) in that order', () => {
    const calls: [number, number][] = [];
    const { model } = setup<City>({
      defaultValue: paris,
      getOptionLabel: label,
      compareWith: (option, value) => {
        calls.push([option.id, value.id]);
        return option.id === value.id;
      },
    });
    model.isSelected(berlin);
    expect(calls).toEqual([[2, 1]]);
  });

  test('isSelected survives a refetch only with a comparator', () => {
    const refetched = { ...paris };
    const reference = setup<City>({
      defaultValue: paris,
      getOptionLabel: label,
    }).model;
    expect(reference.isSelected(refetched)).toBe(false);
    const keyed = setup<City>({
      defaultValue: paris,
      getOptionLabel: label,
      compareWith: byId,
    }).model;
    expect(keyed.isSelected(refetched)).toBe(true);
  });

  test('re-selecting an equal option emits no valueChange', () => {
    const { model, values } = setup<City>({
      defaultValue: paris,
      getOptionLabel: label,
      compareWith: byId,
    });
    model.select({ ...paris });
    expect(values).toEqual([]);
  });

  test('a throwing comparator is contained and treated as different', () => {
    const { model, warnings } = setup<City>({
      defaultValue: paris,
      compareWith: () => {
        throw new Error('boom');
      },
    });
    expect(model.isSelected(berlin)).toBe(false);
    expect(warnings).toHaveLength(1);
  });

  test('an empty value selects nothing', () => {
    expect(setup<City>({ compareWith: byId }).model.isSelected(paris)).toBe(
      false,
    );
  });
});

describe('A01-F15 read-only and disabled', () => {
  test.each([{ readOnly: true }, { disabled: true }])(
    'blocks typing, selecting and committing %j',
    (flag) => {
      const { model, values, texts } = setup({
        defaultValue: 'Warehouse B',
        allowCustomValue: true,
        ...flag,
      });
      model.input('x');
      model.compositionStart();
      model.compositionEnd('y');
      model.select('Other');
      expect(model.commitText()).toBe('none');
      expect(values).toEqual([]);
      expect(texts).toEqual([]);
      expect(model.value).toBe('Warehouse B');
      expect(model.interactive).toBe(false);
    },
  );

  test('programmatic setValue still works, silently', () => {
    const { model, values, texts } = setup({
      defaultValue: 'A',
      readOnly: true,
    });
    model.setValue('B');
    expect(model.value).toBe('B');
    expect(model.inputValue).toBe('B');
    expect(values).toEqual([]);
    expect(texts).toEqual([]);
  });

  test('switching to disabled mid-typing keeps state and stops interaction', () => {
    const { model } = setup({ defaultValue: 'A' });
    model.input('x');
    model.update({ disabled: true });
    model.input('xy');
    expect(model.inputValue).toBe('x');
  });

  test('setValue in controlled mode only warns', () => {
    const { model, warnings } = setup({ value: 'A' });
    model.setValue('B');
    expect(model.value).toBe('A');
    expect(warnings).toHaveLength(1);
  });
});

describe('A01-F16 required and validity', () => {
  test('text-only input is invalid; a committed option is valid', () => {
    const { model } = setup({ required: true });
    model.input('Ams');
    expect(model.validity.valueMissing).toBe(true);
    expect(model.checkValidity()).toBe(false);
    expect(model.validationMessage).toBe(
      'Please select an item from the list.',
    );
    model.select('Amsterdam');
    expect(model.validity.valid).toBe(true);
    expect(model.checkValidity()).toBe(true);
    expect(model.validationMessage).toBe('');
  });

  test('fires the invalid callback on a failed check only', () => {
    const onInvalid = vi.fn();
    const { model } = setup({ required: true, onInvalid });
    model.checkValidity();
    model.select('A');
    model.checkValidity();
    expect(onInvalid).toHaveBeenCalledTimes(1);
  });

  test('aria-invalid appears after the first failed validation and tracks validity after', () => {
    const { model } = setup({ required: true });
    expect(model.invalid).toBe(false);
    model.checkValidity();
    expect(model.invalid).toBe(true);
    model.select('A');
    expect(model.invalid).toBe(false);
    model.clear();
    expect(model.invalid).toBe(true);
  });

  test('a custom value satisfies required in free mode', () => {
    const { model } = setup({ required: true, allowCustomValue: true });
    model.input('Mango');
    model.commitText();
    expect(model.validity.valueMissing).toBe(false);
  });

  test('custom validity message', () => {
    const { model } = setup();
    model.setCustomValidity('Pick a city');
    expect(model.validity.customError).toBe(true);
    expect(model.validationMessage).toBe('Pick a city');
    model.setCustomValidity('');
    expect(model.validity.valid).toBe(true);
  });

  test('a custom valueMissing message is used', () => {
    const { model } = setup({
      required: true,
      valueMissingMessage: 'Required!',
    });
    expect(model.validationMessage).toBe('Required!');
  });

  test('read-only and disabled controls are barred from validation', () => {
    const readOnly = setup({ required: true, readOnly: true }).model;
    expect(readOnly.willValidate).toBe(false);
    expect(readOnly.checkValidity()).toBe(true);
    expect(setup({ required: true, disabled: true }).model.validity.valid).toBe(
      true,
    );
  });

  test("an empty value pending resolution is the host's non-empty value and counts as present", () => {
    expect(
      setup({ required: true, defaultValue: 812 as unknown as string }).model
        .validity.valid,
    ).toBe(true);
  });
});
