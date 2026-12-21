import { describe, expect, test } from 'vitest';
import './war-result-page.js';
import { convertShowIcon } from './result-page-values.js';
import type { WarResultPage } from './war-result-page.js';

/** Mounts a result page with a title, as the page of a failed request would. */
function mount(): WarResultPage {
  const element = document.createElement('war-result-page') as WarResultPage;
  element.heading = 'Failed';
  document.body.append(element);
  return element;
}

describe('war-result-page sync contract', () => {
  test('focus returns after moving focus to the title, without waiting for a module', async () => {
    const element = mount();
    await element.updateComplete;
    element.focus();
    expect(element.shadowRoot?.activeElement?.classList.contains('heading')).toBe(true);
    element.remove();
  });

  test('actions and meta render once their features load, and triggerAction clicks', async () => {
    const element = mount();
    element.actions = [{ id: 'retry', label: 'Retry' }];
    element.meta = [{ label: 'Items', value: 1200 }];
    expect(await element.triggerAction('retry')).toBe(true);
    expect(element.shadowRoot?.querySelector('[data-war-action="retry"]')).not.toBeNull();
    expect(element.shadowRoot?.querySelector('dl')).not.toBeNull();
    element.remove();
  });

  test('copyCode answers false when there is no code', async () => {
    const element = mount();
    expect(await element.copyCode()).toBe(false);
    element.remove();
  });

  test('the show-icon attribute hides the icon only for the text false', () => {
    expect(convertShowIcon('false')).toBe(false);
    expect(convertShowIcon('')).toBe(true);
    expect(convertShowIcon(null)).toBe(true);
  });
});
