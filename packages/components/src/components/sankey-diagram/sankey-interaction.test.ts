import { afterEach, describe, expect, it } from 'vitest';
import { mountSankey } from './__fixtures__/sankey-test-kit.js';

afterEach(() => document.body.replaceChildren());

describe('sankey interaction', () => {
  it('searches and traces nodes', async () => {
    const el = await mountSankey();
    expect(el.search('b')).toContain('B');
    expect(el.trace('C', 'up')).toContain('A');
    expect(el.trace('C', 'down')).toContain('D');
    expect(el.trace('C')).toEqual(expect.arrayContaining(['A', 'D']));
  });

  it('moves, saves and resets the layout', async () => {
    const el = await mountSankey();
    el.moveNode('B', 20);
    expect(Object.keys(el.saveLayout())).toContain('B');
    el.resetLayout();
    expect(el.saveLayout().B).toBeUndefined();
  });

  it('round-trips the share string', async () => {
    const el = await mountSankey();
    const text = el.toShareString();
    expect(el.applyShareString(text)).toBe(true);
    expect(el.applyShareString('%%%')).toBe(false);
  });

  it('commits or discards a scenario of changed link values', async () => {
    const el = await mountSankey();
    const id = el.getLinks()[0]!.id;
    el.startScenario();
    expect(el.inScenario).toBe(true);
    el.setLinkValue(id, 99);
    el.discard();
    expect(el.inScenario).toBe(false);
    el.startScenario();
    el.setLinkValue(id, 50);
    el.commit();
    expect(el.inScenario).toBe(false);
  });

  it('collapses and expands a group and selects links', async () => {
    const el = await mountSankey();
    el.collapse('Mid');
    await el.updateComplete;
    expect(el.getLayout().nodes.length).toBe(3);
    el.expand('Mid');
    await el.updateComplete;
    expect(el.getLayout().nodes.length).toBe(4);
    el.selectLink(el.getLinks()[0]!.id);
    el.selectLink(el.getLinks()[1]!.id, true);
    expect(Array.isArray(el.selectRange([0, 0], [500, 500]))).toBe(true);
  });
});
