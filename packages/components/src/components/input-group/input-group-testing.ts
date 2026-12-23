import type { WarInputGroupValues } from './input-group-model.js';

interface TestableGroup extends HTMLElement {
  values: WarInputGroupValues;
  updateComplete: Promise<unknown>;
  getState(): unknown;
}

/** DOM helpers for tests in any framework. */
export const warInputGroupTestUtils = {
  async setData(group: HTMLElement, values: WarInputGroupValues) {
    const target = group as TestableGroup;
    target.values = values;
    await target.updateComplete;
    return target.getState();
  },
  /** Types into a part the way a user would. */
  async interact(group: HTMLElement, part: string, text: string) {
    const target = group as TestableGroup;
    await target.updateComplete;
    const input = target.shadowRoot?.querySelector<HTMLInputElement>(
      `[data-part="${part}"]`,
    );
    if (!input) throw new Error(`No part named ${part}`);
    input.value = text;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
    await target.updateComplete;
    return target.getState();
  },
};
