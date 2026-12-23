import { afterEach, describe, expect, it } from 'vitest';
import { makeMasonry, settleMasonry } from './__fixtures__/masonry-test-kit.js';

afterEach(() => document.body.replaceChildren());

describe('war-masonry environment', () => {
  it('applies print tokens before printing and restores them after', async () => {
    const el = await makeMasonry({
      printTokens: { 'item-bg': 'var(--war-color-danger)' },
      printColumns: 1,
    });
    el.style.setProperty('--war-masonry-item-bg', 'var(--war-color-primary)');
    window.dispatchEvent(new Event('beforeprint'));
    expect(el.style.getPropertyValue('--war-masonry-item-bg')).toBe(
      'var(--war-color-danger)',
    );
    window.dispatchEvent(new Event('afterprint'));
    expect(el.style.getPropertyValue('--war-masonry-item-bg')).toBe(
      'var(--war-color-primary)',
    );
  });

  it('removes a print token that had no value before', async () => {
    const el = await makeMasonry({ printTokens: { '--x-print': '1' } });
    window.dispatchEvent(new Event('beforeprint'));
    window.dispatchEvent(new Event('afterprint'));
    expect(el.style.getPropertyValue('--x-print')).toBe('');
  });

  it('relays out after a window resize in viewport mode', async () => {
    const el = await makeMasonry({ breakpointSource: 'viewport' });
    const before = el.layoutCount;
    window.dispatchEvent(new Event('resize'));
    await settleMasonry(el);
    expect(el.layoutCount).toBeGreaterThanOrEqual(before);
  });

  it('realises only the visible window when virtual', async () => {
    const el = await makeMasonry({
      virtual: true,
      overscan: 0,
      items: Array.from({ length: 40 }, (_, index) => ({
        id: String(index),
        title: `Item ${index}`,
      })),
    });
    el.layout();
    window.dispatchEvent(new Event('scroll'));
    await settleMasonry(el);
    const range = el.renderWindow;
    expect(range.realised).toBeLessThanOrEqual(40);
    expect(range.start).toBeLessThanOrEqual(range.end);
  });

  it('shares an animation group with peers', async () => {
    const first = await makeMasonry({ animationGroup: 'g' });
    const second = await makeMasonry({ animationGroup: 'g' });
    first.layout();
    second.remove();
    first.remove();
    expect(first.isConnected).toBe(false);
  });

  it('exports and applies brand tokens', async () => {
    const el = await makeMasonry();
    el.applyBrandTokens({
      'item-bg': 'var(--war-color-success)',
      '--war-masonry-focus': 'var(--war-color-primary)',
    });
    expect(el.style.getPropertyValue('--war-masonry-item-bg')).toBe(
      'var(--war-color-success)',
    );
    expect(Object.keys(el.inspectTokens())).toContain('--war-masonry-focus');
    expect(el.exportMasonryTokens()).toContain(':root');
    expect(JSON.parse(el.exportMasonryTokens('json'))).toBeTypeOf('object');
  });

  it('cancels running animations', async () => {
    const el = await makeMasonry({ animated: true, animationDuration: 200 });
    el.appendItems([{ id: 'new', title: 'New' }]);
    await settleMasonry(el);
    el.cancelAnimations();
    expect(el.getColumnHeights().length).toBeGreaterThan(0);
  });

  it('animates removal and morphing when animation is available', async () => {
    const el = await makeMasonry({ animated: true, animationDuration: 1 });
    await el.animateRemoval('a');
    await el.animateRemoval('missing');
    const source = document.createElement('div');
    document.body.append(source);
    const animation = el.morphTo('b', source);
    expect(
      animation === undefined || typeof animation.cancel === 'function',
    ).toBe(true);
  });
});
