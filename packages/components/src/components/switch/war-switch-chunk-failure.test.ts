import { describe, expect, it } from 'vitest';
import { WarSwitch } from './war-switch.js';

describe('war-switch without the confirmation chunk', () => {
  it('keeps the value and tells the user', async () => {
    WarSwitch.features.confirmation.load = () => Promise.reject(new Error('offline'));
    const element = new WarSwitch();
    element.confirmChange = 'any';
    document.body.append(element);
    await element.updateComplete;
    element.shadowRoot!.querySelector<HTMLElement>('button[role="switch"]')!.click();
    await new Promise((done) => setTimeout(done, 20));
    await element.updateComplete;
    expect(element.checked).toBe(false);
    expect(element.shadowRoot!.querySelector('[role="alert"]')?.textContent).toContain(
      'could not load',
    );
    element.remove();
  });
});
