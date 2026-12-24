import { afterEach, describe, expect, it, vi } from 'vitest';
import { setDevMode } from '../../base/dev-warn.js';
import {
  createMounted,
  getLines,
  setTyped,
  updateSettled,
} from './war-form-test-kit.js';

const MARKUP = `<label>Name <input name="name" id="name"></label>
  <label>Mail <input name="mail" id="mail"></label>`;
const req = { rules: { required: true } };
const sleep = (ms = 20) => new Promise((done) => setTimeout(done, ms));
const leave = async (selector: string) => {
  const input = document.querySelector<HTMLInputElement>(selector)!;
  input.focus();
  input.blur();
  await sleep();
};

afterEach(() => (document.body.innerHTML = ''));

describe('FORM-A05-F02 error display modes', () => {
  const mount = (errorDisplayMode: string) =>
    createMounted(
      { errorDisplayMode, fields: { name: req, mail: req } } as never,
      MARKUP,
    );

  it('shows an invalid start at once in immediate mode', async () => {
    await mount('immediate');
    await sleep();
    expect(getLines()).toHaveLength(2);
  });

  it('waits for the field to be left in touched mode', async () => {
    const form = await mount('touched');
    await setTyped('#name', 'a');
    await setTyped('#name', '');
    expect(getLines()).toEqual([]);
    expect(form.getErrors()['name']).toBeDefined();
    await leave('#name');
    expect(getLines()).toHaveLength(1);
    await form.reset();
    await sleep();
    expect(getLines()).toEqual([]);
  });

  it('waits for a change and a blur in dirty mode', async () => {
    await mount('dirty');
    await leave('#name');
    expect(getLines()).toEqual([]);
    await setTyped('#mail', 'a');
    await setTyped('#mail', '');
    await leave('#mail');
    expect(getLines()).toEqual([]);
  });

  it('shows nothing before a submit in submitted mode, and follows a new mode', async () => {
    const form = await mount('submitted');
    await setTyped('#name', 'a');
    await setTyped('#name', '');
    await leave('#name');
    expect(getLines()).toEqual([]);
    expect(
      document.querySelector('#name')!.getAttribute('aria-invalid'),
    ).toBeNull();
    form.errorDisplayMode = 'touched';
    await sleep();
    expect(getLines()).toHaveLength(1);
    form.errorDisplayMode = 'submitted';
    await sleep();
    await form.submit();
    await sleep();
    expect(getLines()).toHaveLength(2);
  });
});

describe('FORM-A05-F03 placement', () => {
  const mount = async (options: object) => {
    const form = await createMounted(
      { fields: { name: req }, ...options } as never,
      MARKUP,
    );
    await form.validate();
    await updateSettled();
    return form;
  };
  const line = () => document.querySelector<HTMLElement>('[data-war-error]')!;
  const input = () => document.querySelector('#name')!;

  it('writes above, between the label text and the input', async () => {
    await mount({ errorPlacement: 'above' });
    expect(line().nextElementSibling).toBe(input());
    expect(input().getAttribute('aria-describedby')).toContain(line().id);
  });

  it('marks a line at the inline end', async () => {
    await mount({ errorPlacement: 'inline-end' });
    expect(line().dataset['warPlace']).toBe('inline-end');
  });

  it('writes in the container of the page', async () => {
    const own = `${MARKUP}<div id="box"></div>`;
    const form = await createMounted(
      { fields: { name: req }, errorContainer: '#box' } as never,
      own,
    );
    await form.validate();
    await updateSettled();
    const box = document.querySelector('#box')!;
    expect(box.textContent).toBe('This field is required.');
    expect(input().getAttribute('aria-describedby')).toContain(line().id);
  });

  it('keeps the line there before and after a message', async () => {
    const form = await createMounted(
      { fields: { name: req }, reserveErrorSpace: true },
      MARKUP,
    );
    await sleep();
    const before = document.querySelector('[data-war-error-for="name"]')!;
    await form.validate();
    await updateSettled();
    expect(before.textContent).toBe('This field is required.');
    await form.setValue('name', 'x', { validate: true });
    await sleep();
    expect(before.isConnected).toBe(true);
    expect(before.textContent).toBe('');
  });
});

describe('FORM-A05-F04 several messages', () => {
  const rules = { minLength: 8, pattern: '.*[0-9].*', email: true };
  const mount = async (options: object) => {
    const form = await createMounted(
      {
        fields: { name: { rules } },
        validateOn: 'change',
        ...options,
      } as never,
      MARKUP,
    );
    await setTyped('#name', 'abc');
    await updateSettled();
    return form;
  };
  const items = () =>
    [...document.querySelectorAll('[data-war-error] li')].map(
      (item) => item.textContent,
    );

  it('shows the first by priority, and holds all of them', async () => {
    const form = await mount({
      showAllErrors: false,
      validatorPriority: ['pattern'],
    });
    expect(items()).toEqual([]);
    expect(getLines()).toEqual(['Use the requested format.']);
    expect(form.getFieldState('name').errors).toHaveLength(3);
  });

  it('lists them, cut at the most, with how many are left out', async () => {
    await mount({ showAllErrors: true, maxErrorsPerField: 2 });
    expect(items()).toHaveLength(3);
    expect(items()[2]).toBe('+1 more');
  });

  it('takes out one item and keeps the others', async () => {
    await mount({ showAllErrors: true });
    const kept = document.querySelector('[data-war-error] li:last-child')!;
    await setTyped('#name', 'abc1');
    await updateSettled();
    expect(items()).toHaveLength(2);
    expect(document.querySelector('[data-war-error] li:last-child')).toBe(kept);
  });
});

describe('FORM-A05-F05 to F07 templates', () => {
  const mount = async (options: object, value = 'ab') => {
    const form = await createMounted(
      {
        fields: { name: { rules: { minLength: 3 } } },
        validateOn: 'change',
        ...options,
      } as never,
      MARKUP,
    );
    await setTyped('#name', value);
    await updateSettled();
    return form;
  };

  it('fills label, limit, value and length, and keeps doubled braces', async () => {
    await mount({
      messages: {
        minLength: '{label}: {value} has {actualLength} of {min} {{x}}',
      },
    });
    expect(getLines()).toEqual(['Name: ab has 2 of 3 {x}']);
  });

  it('writes a value that looks like a name as it is, never as HTML', async () => {
    await mount({ messages: { minLength: '{value}' } }, '<b');
    expect(getLines()).toEqual(['<b']);
    expect(document.querySelector('[data-war-error] b')).toBeNull();
  });

  it('leaves an unknown name and warns once', async () => {
    setDevMode(true);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    await mount({ messages: { minLength: 'No {nothing} here' } });
    expect(getLines()).toEqual(['No {nothing} here']);
    await setTyped('#name', 'a');
    expect(
      warn.mock.calls.filter(([a]) => String(a).includes('nothing')),
    ).toHaveLength(1);
    setDevMode(false);
  });

  it('takes a function with the field and locale, and a plural', async () => {
    await mount({
      messages: {
        minLength: (
          slots: { label: string; min: number },
          at: { path: string; locale: string },
        ) => `${slots.label} ${at.path} ${at.locale} {min}`,
      },
    });
    expect(getLines()).toEqual(['Name name en 3']);
    document.body.innerHTML = '';
    await mount({
      messages: {
        minLength: {
          type: 'plural',
          argument: 'min',
          variants: { one: '# letter', other: '# letters' },
        },
      },
    });
    expect(getLines()).toEqual(['3 letters']);
  });

  it('asks the page for a text nobody has', async () => {
    const onMissingMessage = vi.fn(() => 'Mine.');
    await mount({
      onMissingMessage,
      fields: { name: { rules: { custom: () => ({ key: 'odd' }) } } },
      validators: { name: () => ({ key: 'odd' }) },
    });
    await updateSettled();
    expect(onMissingMessage).toHaveBeenCalledWith(
      'odd',
      expect.any(String),
      'name',
    );
  });
});

describe('FORM-A05-F05 messages of native constraints', () => {
  it('fills the label and the value too', async () => {
    const form = await createMounted(
      { messages: { name: '{label}: "{value}" has {actualLength}' } },
      `<label>Name <input name="name" id="name" pattern="[0-9]+"></label>`,
    );
    await setTyped('#name', 'ab');
    await form.validate();
    await updateSettled();
    expect(getLines()).toEqual(['Name: "ab" has 2']);
  });
});

describe('FORM-A05-F03 reserved lines go when nothing needs them', () => {
  const reserved = () => document.querySelectorAll('[data-war-reserve]');
  const mount = async () => {
    const form = await createMounted(
      { fields: { name: req, mail: req }, reserveErrorSpace: true },
      MARKUP,
    );
    await sleep();
    return form;
  };

  it('takes them out when the option is turned off', async () => {
    const form = await mount();
    await form.validate();
    await updateSettled();
    form.reserveErrorSpace = false;
    await sleep();
    expect(reserved()).toHaveLength(0);
    expect(getLines()).toHaveLength(2);
    await form.reset();
    await sleep();
    expect(document.querySelectorAll('[data-war-error]')).toHaveLength(0);
    form.reserveErrorSpace = true;
    await sleep();
    expect(reserved()).toHaveLength(2);
  });

  it('takes out the line of a field that left the form', async () => {
    await createMounted(
      { fields: { name: req, mail: req }, reserveErrorSpace: true },
      `<input name="name" id="name"><input name="mail" id="mail">`,
    );
    await sleep();
    document.querySelector('#mail')!.remove();
    await sleep();
    expect(reserved()).toHaveLength(1);
  });
});
