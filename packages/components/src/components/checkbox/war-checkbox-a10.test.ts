import { afterEach, describe, expect, it } from 'vitest';
import { WarCheckbox } from './war-checkbox.js';

async function mount() {
  const checkbox = new WarCheckbox();
  checkbox.label = 'Framework integration';
  checkbox.value = 'accepted';
  document.body.append(checkbox);
  await checkbox.updateComplete;
  return checkbox;
}

afterEach(() => document.body.replaceChildren());

describe('WarCheckbox A10 framework integration', () => {
  it('retargets composed change events to framework listeners outside the shadow root', async () => {
    const host = document.createElement('section');
    const checkbox = new WarCheckbox();
    checkbox.label = 'Terms';
    host.append(checkbox);
    document.body.append(host);
    await checkbox.updateComplete;

    const received: Event[] = [];
    host.addEventListener('war-change', (event) => received.push(event));
    checkbox.shadowRoot?.querySelector('button')?.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Enter',
        bubbles: true,
        composed: true,
      }),
    );

    expect(received).toHaveLength(1);
    expect(received[0]?.target).toBe(checkbox);
    expect(received[0]?.bubbles).toBe(true);
    expect(received[0]?.composed).toBe(true);
    expect(
      (received[0] as CustomEvent<{ checked: boolean }>).detail.checked,
    ).toBe(true);
  });

  it('keeps the custom element usable through standard DOM properties and methods', async () => {
    const checkbox = await mount();
    checkbox.checked = false;
    checkbox.check();
    await checkbox.updateComplete;

    expect(checkbox.checked).toBe(true);
    expect(checkbox.value).toBe('accepted');
    expect(
      checkbox.shadowRoot?.querySelector('[part="label"]')?.textContent,
    ).toContain('Framework integration');
  });
});
