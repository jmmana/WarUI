import { afterEach, describe, expect, it } from 'vitest';
import './war-form.js';
import { createFieldBinding, WarFieldController } from './field-controller.js';

const wait = () => new Promise((resolve) => setTimeout(resolve, 20));
const mount = () => {
  const form = document.createElement('war-form');
  document.body.append(form);
  return form;
};
const host = () => ({
  updates: 0,
  addController: () => {},
  removeController: () => {},
  requestUpdate() {
    this.updates++;
  },
  updateComplete: Promise.resolve(true),
});

afterEach(() => {
  document.body.innerHTML = '';
});

describe('field controller', () => {
  it('FORM-A02-F03 registering a path keeps the value it started with', async () => {
    const form = mount();
    form.initialValues = { a: 'first' };
    await form.getState();
    form.register('a', { mode: 'controlled' });
    await wait();
    expect(form.getValue('a')).toBe('first');
    expect(form.getValues()).toEqual({ a: 'first' });
  });

  it('FORM-A02-F11 says nothing after destroy', async () => {
    const form = mount();
    let calls = 0;
    createFieldBinding(form, 'a', () => calls++).destroy();
    await form.getState();
    await wait();
    expect(calls).toBe(0);
  });

  it('FORM-A02-F11 stops after hostDisconnected and follows its options', async () => {
    const form = mount();
    const element = host();
    const options = { disabled: false };
    const controller = new WarFieldController(
      element,
      () => form,
      'a',
      options,
    );
    expect(controller.field.disabled).toBe(false);
    options.disabled = true;
    expect(controller.field.disabled).toBe(true);
    await wait();
    expect(form.getFieldRegistry).toBeDefined();
    controller.hostDisconnected();
    const before = element.updates;
    await form.setValue('a', 'x');
    await wait();
    expect(element.updates).toBe(before);
  });
});
