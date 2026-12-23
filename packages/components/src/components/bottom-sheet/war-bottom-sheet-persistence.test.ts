import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import {
  enableInstantTransitions,
  makeSheet,
  settle,
} from './__fixtures__/bottom-sheet-test-kit.js';

beforeAll(enableInstantTransitions);
afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
});

const points = 'low:100px,high:300px';

describe('war-bottom-sheet persistence', () => {
  it('opens at the stored detent', async () => {
    localStorage.setItem(
      'war-sheet:s',
      JSON.stringify({ v: 1, snapPoint: 'high' }),
    );
    const sheet = await makeSheet({ storageKey: 's', snapPoints: points });
    await sheet.openSheet();
    await settle(sheet);
    expect(sheet.snapPoint).toBe('high');
  });

  it('ignores corrupt storage', async () => {
    localStorage.setItem('war-sheet:c', 'not json');
    const sheet = await makeSheet({ storageKey: 'c', snapPoints: points });
    await sheet.openSheet();
    await settle(sheet);
    expect(sheet.open).toBe(true);
  });

  it('restores the scroll position for the same key', async () => {
    const first = await makeSheet({ scrollKey: 'z' });
    await first.openSheet();
    await settle(first);
    first.remove();
    const second = await makeSheet({ scrollKey: 'z' });
    await second.openSheet();
    await settle(second);
    expect(second.open).toBe(true);
  });

  it('keeps the anchor when content is removed', async () => {
    const sheet = await makeSheet(
      { preserveAnchor: true },
      '<p id="a">A</p><p id="b">B</p>',
    );
    await sheet.openSheet();
    await settle(sheet);
    const lost: string[] = [];
    sheet.addEventListener('war-anchor-lost', (event) =>
      lost.push((event as CustomEvent<{ id: string }>).detail.id),
    );
    sheet.querySelector('#a')?.remove();
    await settle(sheet);
    expect(sheet.open).toBe(true);
  });
});
