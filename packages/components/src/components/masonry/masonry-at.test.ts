/// <reference types="vite/client" />
 
import { afterEach, describe, expect, it } from 'vitest';
import './war-masonry.js';
import type { WarMasonry } from './war-masonry.js';
import {
  auditMasonryAccessibility,
  masonryAtMatrix,
  masonryKnownDifferences,
} from './masonry-at.js';

afterEach(() => document.body.replaceChildren());

async function mount(count = 4, setup?: (m: WarMasonry) => void) {
  const m = document.createElement('war-masonry');
  m.setAttribute('label', 'Cards');
  setup?.(m);
  for (let i = 0; i < count; i++) {
    const card = document.createElement('article');
    card.dataset.key = String(i + 1);
    card.textContent = `Card ${i + 1}`;
    m.append(card);
  }
  document.body.append(m);
  await m.updateComplete;
  m.layout();
  return m;
}

describe('MSNRY-A05-F15 assistive-technology compatibility', () => {
  it('the default markup passes the contract on every item', async () => {
    const m = await mount();
    expect(auditMasonryAccessibility(m)).toEqual([]);
    const container = m.shadowRoot!.querySelector('.container')!;
    expect(container.getAttribute('role')).toBe('list');
    expect(
      m.getAccessibilitySnapshot().map((i) => [i.role, i.position, i.count]),
    ).toEqual([
      ['listitem', 1, 4],
      ['listitem', 2, 4],
      ['listitem', 3, 4],
      ['listitem', 4, 4],
    ]);
  });

  it('the contract still holds after items are added, removed and reordered', async () => {
    const m = await mount(5);
    m.removeItem('2');
    m.layout();
    expect(auditMasonryAccessibility(m)).toEqual([]);
    expect(m.getAccessibilitySnapshot().map((i) => i.count)).toEqual([
      4, 4, 4, 4,
    ]);
    m.reorder(0, 2);
    m.layout();
    expect(auditMasonryAccessibility(m)).toEqual([]);
  });

  it('works with data-driven items and with an empty masonry', async () => {
    const m = await mount(0, (el) => {
      el.items = [
        { id: 1, title: 'One' },
        { id: 2, title: 'Two' },
      ];
    });
    await m.updateComplete;
    m.layout();
    expect(auditMasonryAccessibility(m)).toEqual([]);
    const empty = await mount(0);
    expect(auditMasonryAccessibility(empty)).toEqual([]);
  });

  it('reports the problems that would make assistive technology disagree', async () => {
    const m = await mount();
    const first = m.querySelector<HTMLElement>('[data-key="1"]')!;
    first.setAttribute('aria-hidden', 'true');
    m.querySelector<HTMLElement>('[data-key="2"]')!.tabIndex = 3;
    m.querySelector<HTMLElement>('[data-key="3"]')!.setAttribute(
      'aria-posinset',
      '9',
    );
    m.shadowRoot!.querySelector('.container')!.removeAttribute('aria-label');
    const rules = auditMasonryAccessibility(m).map((f) => f.rule);
    expect(rules).toEqual(
      expect.arrayContaining([
        'aria-hidden',
        'positive-tabindex',
        'item-position',
        'container-name',
        'roving-tabindex',
      ]),
    );
  });

  it('exactly one item is a tab stop and arrow keys keep it that way', async () => {
    const m = await mount();
    const stops = () =>
      m.getAccessibilitySnapshot().filter((i) => i.tabindex >= 0).length;
    expect(stops()).toBe(1);
    m.querySelector<HTMLElement>('[data-key="1"]')!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
    );
    expect(stops()).toBe(1);
  });

  it('never branches on the browser or the screen reader', () => {
    const raw = import.meta.glob<string>('./*.ts', {
      query: '?raw',
      import: 'default',
      eager: true,
    });
    const sources = Object.entries(raw)
      .map(([path, text]) => [path.slice(2), text] as const)
      .filter(
        ([name]) => !name.endsWith('.test.ts') && name !== 'masonry-at.ts',
      );
    expect(sources.length).toBeGreaterThan(3);
    for (const [name, text] of sources) {
      expect(text, name).not.toMatch(
        /navigator\.(userAgent|userAgentData|platform|vendor)/,
      );
      expect(text, name).not.toMatch(/\b(NVDA|JAWS|VoiceOver|TalkBack)\b/i);
    }
  });

  it('states the supported matrix and the known differences', () => {
    const readers = new Set(masonryAtMatrix.map((t) => t.screenReader));
    expect([...readers].sort()).toEqual([
      'JAWS',
      'NVDA',
      'TalkBack',
      'VoiceOver',
    ]);
    expect(masonryAtMatrix.every((t) => t.status === 'declared')).toBe(true);
    expect(masonryKnownDifferences.length).toBeGreaterThan(0);
  });
});
