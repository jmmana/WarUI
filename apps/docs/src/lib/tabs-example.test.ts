import { describe, expect, it } from 'vitest';
import { tabsExample, tabsFeatureIds } from './tabs-example.js';

describe('WarTabs live examples', () => {
  it.each(tabsFeatureIds)('%s renders working tabs', async (id) => {
    const target = document.body.appendChild(document.createElement('div'));
    const demo = tabsExample(id);
    await demo.render(
      target,
      Object.fromEntries(demo.controls.map((c) => [c.name, c.default])),
    );
    const tabs = target.querySelector('war-tabs')!;
    await tabs.updateComplete;
    const second = tabs.shadowRoot!.querySelectorAll('button')[1]!;
    const first = tabs.shadowRoot!.querySelectorAll('button')[0]!;
    (second.getAttribute('aria-selected') === 'true' ? first : second).click();
    expect(target.querySelector('output')!.textContent).toContain('Selected');
    target.remove();
  });
  it('covers 13 features and rejects unknown ids', () => {
    expect(tabsFeatureIds).toHaveLength(13);
    expect(() => tabsExample('TABS-X')).toThrow('Unknown tabs feature');
  });
});
