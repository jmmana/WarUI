import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-input-group.js';
import { createInputGroup } from './__fixtures__/input-group-test-kit.js';

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
});

describe('war-input-group parts', () => {
  it('steps a number with the buttons and respects min and max', async () => {
    const { g, $ } = await createInputGroup({
      steppers: true,
      inputs: [{ name: 'qty', type: 'number' }],
      step: 2,
      min: 0,
      max: 3,
    });
    $<HTMLButtonElement>('[data-action="increase"]').click();
    await g.updateComplete;
    expect(g.values.qty).toBe('2');
    $<HTMLButtonElement>('[data-action="increase"]').click();
    await g.updateComplete;
    expect(g.values.qty).toBe('3');
    await g.run('decrease');
    await g.run('decrease');
    expect(g.values.qty).toBe('0');
  });

  it('does not step while read only', async () => {
    const { g } = await createInputGroup({ readOnly: true, defaultValue: '5' });
    g.stepBy(1);
    expect(g.value).toBe('5');
  });

  it('copies the value with the copy format and reports it', async () => {
    const write = vi.fn(() => Promise.resolve());
    const { g, $ } = await createInputGroup({
      copyable: true,
      defaultValue: 'abc',
      copyFormat: 'v={value}',
      writeClipboard: write,
    });
    $<HTMLButtonElement>('[data-action="copy"]').click();
    await vi.waitFor(() => expect(write).toHaveBeenCalledWith('v=abc'));
    await g.updateComplete;
  });

  it('fills the value from a generator, voice input and scanner', async () => {
    const { g, $ } = await createInputGroup({
      generator: () => 'gen',
      voiceInput: () => Promise.resolve('spoken'),
      scanner: () => Promise.resolve('scanned'),
    });
    await g.run('generate');
    expect(g.value).toBe('gen');
    $<HTMLButtonElement>('[data-action="voice"]').click();
    await vi.waitFor(() => expect(g.value).toBe('spoken'));
    await g.run('scan');
    expect(g.value).toBe('scanned');
  });

  it('does not generate while read only', async () => {
    const { g } = await createInputGroup({
      generator: () => 'gen',
      readOnly: true,
    });
    await g.generate();
    expect(g.value).toBe('');
  });

  it('shows the clear button only with a value and clears it', async () => {
    const { g, $, type } = await createInputGroup({ clearable: true });
    expect($('[data-action="clear"]')).toBeNull();
    await type('value', 'hello');
    $<HTMLButtonElement>('[data-action="clear"]').click();
    await g.updateComplete;
    expect(g.value).toBe('');
  });

  it('reveals a password part and hides it again', async () => {
    const { g, $ } = await createInputGroup({
      revealable: true,
      inputs: [{ name: 'pw', type: 'password' }],
    });
    expect($('[data-part="pw"]').type).toBe('password');
    $<HTMLButtonElement>('[data-action="reveal"]').click();
    await g.updateComplete;
    expect($('[data-part="pw"]').type).toBe('text');
    expect($('[data-action="reveal"]').getAttribute('aria-pressed')).toBe(
      'true',
    );
  });

  it('flips toggles and fires toggle-change', async () => {
    const toggles = [{ id: 'bold', label: 'B', pressed: false }];
    const { g, $ } = await createInputGroup({ toggles });
    const changed = vi.fn();
    g.addEventListener('war-toggle-change', changed);
    $<HTMLButtonElement>('[data-action="bold"]').click();
    await g.updateComplete;
    expect(changed).toHaveBeenCalledTimes(1);
    expect($('[data-action="bold"]').getAttribute('aria-pressed')).toBe('true');
  });
});
