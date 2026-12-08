import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-input-group.js';
import type { WarInputGroup } from './war-input-group.js';
import {
  formatColor,
  parseColor,
  toE164,
  warInputGroupTestUtils as utils,
} from './input-group-model.js';

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
});

async function make(props: Partial<WarInputGroup> = {}) {
  const g = document.createElement('war-input-group') as WarInputGroup;
  Object.assign(g, props);
  document.body.append(g);
  await g.updateComplete;
  const $ = <T extends HTMLElement = HTMLInputElement>(selector: string) =>
    g.shadowRoot!.querySelector<T>(selector)!;
  return { g, $ };
}

describe('war-input-group', () => {
  it('joins addons to the input and keeps them out of the value', async () => {
    const { g, $ } = await make({ prefixText: '$', suffixText: 'USD' });
    await utils.interact(g, 'value', '12');
    expect($('[part~="prefix"]').textContent).toBe('$');
    expect(g.value).toBe('12');
  });

  it('combines parts and splits a new value', async () => {
    const { g } = await make({
      inputs: [{ name: 'first' }, { name: 'last' }],
      combine: '-',
    });
    g.value = 'a-b';
    expect(g.values).toEqual({ first: 'a', last: 'b' });
    expect(g.value).toBe('a-b');
  });

  it('validates required parts, ranges and server errors', async () => {
    const { g } = await make({
      range: true,
      inputs: [{ name: 'from' }, { name: 'to' }],
    });
    g.values = { from: '9', to: '2' };
    expect(g.validate()).toBe(false);
    expect(g.state.errors.to).toBeTruthy();
    g.values = { from: '1', to: '2' };
    g.setErrors({ from: 'Taken' });
    expect(g.state.status).toBe('error');
    await utils.interact(g, 'from', '3');
    expect(g.partErrors).toBeUndefined();
  });

  it('asks before a confirmed action and lets it be cancelled', async () => {
    const { g, $ } = await make({
      defaultValue: 'x',
      clearable: true,
      confirmActions: ['clear'],
    });
    await g.run('clear');
    await g.updateComplete;
    expect(g.value).toBe('x');
    $<HTMLButtonElement>('[data-confirm="yes"]').click();
    await vi.waitFor(() => expect(g.value).toBe(''));
    g.value = 'y';
    g.addEventListener('war-before-action', (e) => e.preventDefault());
    await g.run('clear');
    expect(g.value).toBe('y');
  });

  it('shows submit progress, failure and retry', async () => {
    let fail = true;
    const { g } = await make({
      actionLabel: 'Go',
      onSubmit: () =>
        fail ? Promise.reject(new Error('no')) : Promise.resolve(),
    });
    const errors = vi.fn();
    g.addEventListener('war-error', errors);
    await g.run('submit');
    expect(errors).toHaveBeenCalled();
    fail = false;
    await g.retry();
    await g.updateComplete;
    expect(g.loading).toBe(false);
  });

  it('runs the built-in patterns', async () => {
    const otp = await make({ pattern: 'otp', length: 3 });
    const done = vi.fn();
    otp.g.addEventListener('war-complete', done);
    for (const [i, d] of ['1', '2', '3'].entries())
      await utils.interact(otp.g, `d${i + 1}`, d);
    expect(done).toHaveBeenCalled();
    const quantity = await make({ pattern: 'quantity' });
    await utils.interact(quantity.g, 'slider', '40');
    expect(quantity.g.values.quantity).toBe('40');
    const tags = await make({ pattern: 'tags', maxTags: 2 });
    tags.g.addTag('a');
    tags.g.addTag('a');
    tags.g.addTag('b');
    tags.g.addTag('c');
    expect(tags.g.value).toBe('a,b');
    expect(toE164('300 123 4567', 'CO')).toBe('+573001234567');
    const red = ['#', 'ff0000'].join('');
    expect(formatColor(parseColor(red), 'hex')).toBe(red);
  });

  it('keeps history, drafts without passwords, and controlled values', async () => {
    const { g } = await make({
      history: true,
      persistKey: 'k',
      inputs: [{ name: 'a' }, { name: 'p', type: 'password' }],
    });
    await utils.interact(g, 'a', '1');
    await utils.interact(g, 'p', 'secret');
    expect(localStorage.getItem('war-input-group:k')).not.toContain('secret');
    g.undo();
    expect(g.values.p).toBe('');
    g.redo();
    expect(g.values.p).toBe('secret');
    const owned = await make({ controlled: true });
    await utils.interact(owned.g, 'value', 'no');
    expect(owned.g.value).toBe('');
  });

  it('submits named parts with a form', async () => {
    const { g } = await make({
      name: 'who',
      nameTemplate: '{name}[{part}]',
      inputs: [{ name: 'a', value: '1' }],
    });
    expect((g.formValue() as FormData).get('who[a]')).toBe('1');
  });
});
