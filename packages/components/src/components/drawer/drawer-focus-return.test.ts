import { afterEach, describe, expect, it } from 'vitest';
import './war-drawer.js';

afterEach(() => document.body.replaceChildren());

async function openFromButton(placement: 'left' | 'right' | 'top' | 'bottom') {
  const opener = document.createElement('button');
  const drawer = document.createElement('war-drawer');
  drawer.placement = placement;
  drawer.heading = 'Menu';
  drawer.animation = 'none';
  const inside = document.createElement('button');
  drawer.append(inside);
  document.body.append(opener, drawer);
  await drawer.updateComplete;
  opener.focus();
  await drawer.show();
  inside.focus();
  return { opener, drawer };
}

describe('war-drawer focus return', () => {
  for (const placement of ['left', 'right', 'top', 'bottom'] as const)
    it(`gives focus back to the opener after closing the ${placement} drawer`, async () => {
      const { opener, drawer } = await openFromButton(placement);
      await drawer.hide();
      expect(document.activeElement).toBe(opener);
    });

  it('leaves focus alone when the user already moved it elsewhere', async () => {
    const { drawer } = await openFromButton('left');
    const other = document.createElement('input');
    document.body.append(other);
    other.focus();
    await drawer.hide();
    expect(document.activeElement).toBe(other);
  });
});
