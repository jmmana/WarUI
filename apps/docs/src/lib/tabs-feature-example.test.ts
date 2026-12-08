import { describe, expect, it } from 'vitest';
import {
  tabsFeatureExample,
  tabsMoreFeatureIds,
} from './tabs-feature-example.js';

describe('WarTabs feature examples', () => {
  it.each(tabsMoreFeatureIds)('%s renders and its actions run', async (id) => {
    const target = document.body.appendChild(document.createElement('div'));
    window.print = () => {};
    await tabsFeatureExample(id).render(target, {});
    const tabs = target.querySelector('war-tabs')!;
    await tabs.updateComplete;
    expect(tabs.shadowRoot!.textContent.trim()).not.toBe('');
    for (const button of target.querySelectorAll<HTMLButtonElement>(
      ':scope > div:first-child > button',
    )) {
      button.click();
      await Promise.resolve();
      await tabs.updateComplete;
    }
    target.remove();
  });
  it('rejects unknown ids', () => {
    expect(() => tabsFeatureExample('TABS-X')).toThrow('Unknown tabs feature');
  });
});
