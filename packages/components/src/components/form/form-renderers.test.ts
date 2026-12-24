import { afterEach, describe, expect, it, vi } from 'vitest';
import { setDevMode } from '../../base/dev-warn.js';
import type { WarFormErrorContext } from './form-renderers.js';
import {
  createMounted,
  getField,
  getLines,
  updateSettled,
} from './war-form-test-kit.js';
import type { WarForm } from './war-form.js';
import type { WarFormErrorSummary } from './war-form-error-summary.js';

const fields = `<label>Name <input name="name"></label><button type="submit">Send</button>`;

const mount = (props: Partial<WarForm>) =>
  createMounted(
    { fields: { name: { rules: { required: true } } }, ...props },
    fields,
  );

const createPill = ({ id, messages, label }: WarFormErrorContext) => {
  const pill = document.createElement('b');
  pill.id = id;
  pill.textContent = `${label}! ${messages.join(' ')}`;
  return pill;
};

const submit = async (form: WarForm) => {
  await form.submit();
  await updateSettled();
};

const getItem = (form: WarForm) =>
  form.shadowRoot!.querySelector<HTMLElement>('.summary li');

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
  setDevMode(false);
});

describe('own error templates (FORM-A05-F22)', () => {
  it('describes the field by the output that took the id', async () => {
    const form = await mount({ fieldErrorTemplate: createPill });
    await submit(form);
    const input = getField('input');
    const id = input.getAttribute('aria-describedby')!;
    expect(document.querySelectorAll(`#${id}`)).toHaveLength(1);
    expect(document.getElementById(id)!.localName).toBe('b');
    expect(getLines()).toEqual(['Name! This field is required.']);
    expect(document.querySelector('label [data-war-error]')).toBeNull();
    await form.setValue('name', 'Ana');
    await form.validate();
    await updateSettled();
    expect(input.hasAttribute('aria-describedby')).toBe(false);
  });
  it('wraps a node without the id and warns; text needs none', async () => {
    setDevMode(true);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    for (const isText of [true, false]) {
      const form = await mount({
        fieldErrorTemplate: () => (isText ? 'Oops' : new Text('Oops')),
      });
      await submit(form);
      const id = getField('input').getAttribute('aria-describedby')!;
      expect(document.getElementById(id)!.textContent).toBe('Oops');
      expect(warn.mock.calls.join(' ').includes('context.id')).toBe(!isText);
    }
  });
  it('keeps the default look for null or a template that throws', async () => {
    for (const fieldErrorTemplate of [
      () => null,
      () => {
        throw new Error('no');
      },
    ]) {
      const form = await mount({ fieldErrorTemplate });
      await submit(form);
      expect(getLines()).toEqual(['This field is required.']);
    }
  });
  it('gives a summary item a link, or uses its own', async () => {
    for (const tag of ['span', 'button']) {
      const form = await mount({
        errorSummary: true,
        errorFocus: 'none',
        summaryItemTemplate: ({ label }) => {
          const made = document.createElement(tag);
          made.textContent = `Fix ${label}`;
          return made;
        },
      });
      await submit(form);
      const link = getItem(form)!.firstElementChild as HTMLElement;
      expect(link.localName).toBe(tag === 'span' ? 'a' : 'button');
      link.click();
      expect(document.activeElement?.getAttribute('name')).toBe('name');
      await form.validate();
      await updateSettled();
      expect(getItem(form)!.firstElementChild).toBe(link);
    }
  });
  it('draws the whole list, or falls back when it lacks links', async () => {
    setDevMode(true);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    for (const isLinked of [true, false]) {
      const form = await mount({
        errorSummary: true,
        summaryTemplate: ({ id, label, items }) => {
          const box = document.createElement('div');
          box.innerHTML = `<h3 id="${id}">${label}</h3>`;
          for (const item of isLinked ? items : []) {
            const button = document.createElement('button');
            button.textContent = item.label;
            button.onclick = item.focus;
            box.append(button);
          }
          return box;
        },
      });
      await submit(form);
      const summary = form.shadowRoot!.querySelector('.summary')!;
      expect(!!summary.querySelector('h3 + button')).toBe(isLinked);
      expect(!!summary.querySelector('li a')).toBe(!isLinked);
    }
    expect(warn.mock.calls.join(' ')).toContain('summaryTemplate');
  });
});

const createFragment = (...nodes: Node[]) => {
  const fragment = document.createDocumentFragment();
  fragment.append(...nodes);
  return fragment;
};

const createText = (tag: string, text: string) => {
  const element = document.createElement(tag);
  element.textContent = text;
  return element;
};

const validate = async (form: WarForm, value: string) => {
  await form.setValue('name', value);
  await form.validate();
  await updateSettled();
};

const summary = { errorSummary: true, errorFocus: 'none' } as const;

describe('the nodes a summary keeps (FORM-A05-F22)', () => {
  it('uses the link a fragment holds', async () => {
    const form = await mount({
      ...summary,
      summaryItemTemplate: () =>
        createFragment(createText('b', '!'), createText('button', 'Fix')),
    });
    await submit(form);
    expect(getItem(form)!.querySelector('a')).toBeNull();
    getItem(form)!.querySelector('button')!.click();
    expect(document.activeElement?.getAttribute('name')).toBe('name');
  });
  it('shows a fragment again when the same error comes back', async () => {
    const form = await mount({
      ...summary,
      summaryItemTemplate: ({ label }) =>
        createFragment(createText('b', label)),
    });
    await submit(form);
    await validate(form, 'Ana');
    await validate(form, '');
    expect(getItem(form)!.textContent).toContain('Name');
  });
  it('draws again with another template', async () => {
    const form = await mount({
      ...summary,
      summaryItemTemplate: () => 'one',
    });
    await submit(form);
    form.summaryItemTemplate = () => 'two';
    form.requestUpdate();
    await updateSettled();
    expect(getItem(form)!.textContent).toContain('two');
  });
  it('gives each summary of the form its own node', async () => {
    const form = await mount({
      ...summary,
      summaryItemTemplate: ({ label }) => createText('span', label),
    });
    const other = document.createElement(
      'war-form-error-summary',
    ) as WarFormErrorSummary;
    form.id = 'order';
    other.for = 'order';
    document.body.append(other);
    await submit(form);
    await other.updateComplete;
    for (const root of [form.shadowRoot!, other.shadowRoot!])
      expect(root.querySelector('li')!.textContent).toContain('Name');
  });
  it('focuses the element that has the id now', async () => {
    const form = await mount({
      ...summary,
      summaryItemTemplate: () => createText('button', 'Fix'),
    });
    getField('input').id = 'first';
    await submit(form);
    getField('input').id = 'second';
    await validate(form, '');
    getItem(form)!.querySelector('button')!.click();
    expect(document.activeElement?.id).toBe('second');
  });
});
