import { afterEach, describe, expect, it } from 'vitest';
import './war-popover.js';
import type { WarPopover } from './war-popover.js';
import { popoverAdapters } from './popover-adapters.js';
import { popoverTestUtils } from './popover-testing.js';

afterEach(() => document.body.replaceChildren());

async function make(props: Partial<WarPopover> = {}) {
  const pop = document.createElement('war-popover') as WarPopover;
  Object.assign(
    pop,
    { transition: 'none', openDelay: 0, closeDelay: 0 },
    props,
  );
  document.body.append(pop);
  await pop.updateComplete;
  return pop;
}

describe('war-popover brand, palette, adapters, summaries, lazy parts', () => {
  it('builds a brand theme with contrast checks and plain tokens', async () => {
    const pop = await make({ brand: JSON.stringify({ color: `${'#'}1e3a8a`, radius: '12px' }) });
    expect(pop.style.getPropertyValue('--war-popover-radius')).toBe('12px');
    expect((await pop.getBrandReport())?.ok).toBe(true);
    expect(await pop.getBrandTokensCss()).toContain('--war-popover-border-color');
    pop.brand = `${'#'}ffff99`;
    expect((await pop.getBrandReport())?.contrast.some((c) => !c.pass)).toBe(true);
    pop.brand = 'nope';
    expect((await pop.getBrandReport())?.error).toBeTruthy();
    expect(pop.style.getPropertyValue('--war-popover-radius')).toBe('');
  });

  it('applies palettes, colour-blind safe ones and custom lists', async () => {
    const pop = await make({ accentPalette: 'okabe-ito' });
    expect((await pop.getPaletteReport())?.colorBlindSafe).toBe(true);
    expect(pop.style.getPropertyValue('--war-palette-1')).not.toBe('');
    pop.accentPalette = `${'#'}112233, ${'#'}aabbcc`;
    expect((await pop.getPaletteReport())?.kind).toBe('categorical');
    pop.accentPalette = 'unknown';
    expect(await pop.getPaletteReport()).toBeUndefined();
  });

  it('converts both ways through adapters, built in or custom', async () => {
    const pop = await make({
      dataAdapter: 'api',
      rawData: {
        data: { title: 'T', body: 'B', links: [{ key: 'k', text: 'L' }] },
      },
    });
    expect(pop.heading).toBe('T');
    expect(pop.items?.[0]?.id).toBe('k');
    expect(pop.toSource()).toEqual({
      data: { title: 'T', body: 'B', links: [{ key: 'k', text: 'L' }] },
    });
    pop.dataAdapter = 'flat';
    pop.rawData = [
      { id: 'h', name: 'Head', note: null as unknown as string },
      { id: 'a', name: 'A' },
    ];
    await pop.updateComplete;
    expect(pop.heading).toBe('Head');
    expect(pop.content).toBe('');
    pop.dataAdapter = {
      toModel: (s: string) => ({ heading: s, content: '', items: [] }),
      fromModel: (m) => m.heading,
    };
    pop.rawData = 'custom';
    await pop.updateComplete;
    expect(pop.heading).toBe('custom');
    expect(Object.keys(popoverAdapters).length).toBeGreaterThanOrEqual(4);
  });

  it('summarises long lists as text and renders parts only when open', async () => {
    const pop = await make({
      pattern: 'menu',
      items: Array.from({ length: 1000 }, (_, i) => ({
        id: `${i}`,
        label: `Item ${i}`,
      })),
      maxItems: 20,
    });
    expect(pop.shadowRoot!.querySelectorAll('[part="item"]').length).toBe(0);
    await popoverTestUtils.interact(pop, 'open');
    expect(pop.shadowRoot!.querySelectorAll('[part="item"]').length).toBe(20);
    expect(popoverTestUtils.readText(pop)).toContain('Showing 20 of 1000');
    expect(await popoverTestUtils.choose(pop, 'Item 3')).toBe(true);
    expect(await popoverTestUtils.choose(pop, 'Item 999')).toBe(false);
    await popoverTestUtils.setData(pop, { a: 1 });
    expect(pop.data).toEqual({ a: 1 });
    await popoverTestUtils.interact(pop, 'close');
    expect(pop.diagnostics().listeners).toBe(0);
  });
});
