import { afterEach, expect, it } from 'vitest';
import './war-image-comparer.js';
import { diffPixels } from './image-diff.js';

afterEach(() => document.body.replaceChildren());

it('finds the changed region and honours ignored areas', () => {
  const a = new Uint8ClampedArray(32 * 16 * 4);
  const b = a.slice();
  b[(2 * 32 + 3) * 4] = 255;
  const result = diffPixels(a, b, 32, 16);
  expect(result.changed).toBe(1);
  expect(result.passed).toBe(false);
  expect(result.regions).toEqual([{ x: 0, y: 0, width: 8, height: 8 }]);
  const ignored = diffPixels(a, b, 32, 16, {
    ignore: [{ x: 0, y: 0, width: 8, height: 8 }],
  });
  expect(ignored.score).toBe(100);
});

it('moves with the keyboard within limits and snaps', async () => {
  const comparer = document.createElement('war-image-comparer');
  comparer.beforeSrc = 'a.png';
  comparer.afterSrc = 'b.png';
  comparer.max = 90;
  comparer.snap = '75';
  document.body.append(comparer);
  await comparer.updateComplete;
  const divider = comparer.shadowRoot!.querySelector('[role=slider]')!;
  divider.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'End', bubbles: true }),
  );
  expect(comparer.position).toBe(90);
  comparer.setPosition(73);
  expect(comparer.position).toBe(75);
});
