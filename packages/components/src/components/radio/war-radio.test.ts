import { afterEach, describe, expect, it } from 'vitest';
import { defineWarElement } from '../../base/registration.js';
import { WarRadio } from './war-radio.js';

class TestRadio extends WarRadio {}
defineWarElement('test-radio', TestRadio);

async function create(
  setup: (el: TestRadio) => void = () => undefined,
): Promise<TestRadio> {
  const el = new TestRadio();
  el.value = 'option-a';
  setup(el);
  document.body.append(el);
  await el.updateComplete;
  return el;
}

function input(el: TestRadio): HTMLInputElement {
  const node = el.shadowRoot?.querySelector<HTMLInputElement>('input[type=radio]');
  if (!node) throw new Error('no radio input');
  return node;
}

afterEach(() => document.body.replaceChildren());

describe('war-radio', () => {
  it('renders a visually-hidden radio input', async () => {
    const el = await create();
    expect(input(el).type).toBe('radio');
  });

  it('is unchecked by default', async () => {
    const el = await create();
    expect(el.checked).toBe(false);
    expect(input(el).getAttribute('aria-checked')).toBe('false');
  });

  it('reflects checked via attribute', async () => {
    const el = await create((e) => (e.checked = true));
    expect(el.hasAttribute('checked')).toBe(true);
    expect(input(el).getAttribute('aria-checked')).toBe('true');
  });

  it('select() checks the radio', async () => {
    const el = await create();
    el.select();
    await el.updateComplete;
    expect(el.checked).toBe(true);
  });

  it('select() returns false when already checked', async () => {
    const el = await create((e) => (e.checked = true));
    expect(el.select()).toBe(false);
  });

  it('select() returns false when disabled', async () => {
    const el = await create((e) => (e.disabled = true));
    expect(el.select()).toBe(false);
    expect(el.checked).toBe(false);
  });

  it('emits cancelable war-change before selecting', async () => {
    const el = await create();
    el.addEventListener('war-change', (e) => e.preventDefault());
    el.select();
    await el.updateComplete;
    expect(el.checked).toBe(false);
  });

  it('emits war-change with the radio value', async () => {
    const el = await create();
    let detail: { value: string } | undefined;
    el.addEventListener('war-change', (e) => {
      detail = (e as CustomEvent<{ value: string }>).detail;
    });
    el.select();
    expect(detail?.value).toBe('option-a');
  });

  it('toggles on Space keydown', async () => {
    const el = await create();
    input(el).dispatchEvent(
      new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true }),
    );
    await el.updateComplete;
    expect(el.checked).toBe(true);
  });

  it('renders control and dot parts', async () => {
    const el = await create();
    expect(el.shadowRoot?.querySelector('[part=control]')).toBeTruthy();
    expect(el.shadowRoot?.querySelector('[part=dot]')).toBeTruthy();
  });

  it('uses the label attribute as aria-label', async () => {
    const el = await create((e) => (e.label = 'Monthly'));
    expect(input(el).getAttribute('aria-label')).toBe('Monthly');
  });

  it('renders hint text', async () => {
    const el = await create((e) => (e.hint = 'Billed every 30 days'));
    expect(
      el.shadowRoot?.querySelector('[part=hint]')?.textContent,
    ).toBe('Billed every 30 days');
  });
});
