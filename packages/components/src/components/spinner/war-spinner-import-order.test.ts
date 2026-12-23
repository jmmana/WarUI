import { describe, expect, it } from 'vitest';

describe('war-spinner import order', () => {
  it('loads when a file of its class chain is evaluated first', async () => {
    // A bundler may run a base file before the element file; a value import back breaks the chain.
    await import('./spinner-props-appearance-motion.js');
    const { WarSpinner } = await import('./war-spinner.js');

    const early = document.createElement('war-spinner');
    early.label = 'Before upgrade';
    document.body.append(early);
    class SubSpinner extends WarSpinner {
      static override properties = { extra: { type: String } };
      declare extra: string;
    }
    customElements.define('sub-war-spinner', SubSpinner);
    const sub = new SubSpinner();
    sub.label = 'Sub';
    document.body.append(sub);

    expect(customElements.get('war-spinner')).toBe(WarSpinner);
    await early.updateComplete;
    await sub.updateComplete;
    expect(early.label).toBe('Before upgrade');
    expect(sub.label).toBe('Sub');
    expect(early.shadowRoot?.childElementCount).toBeGreaterThan(0);
  });
});
