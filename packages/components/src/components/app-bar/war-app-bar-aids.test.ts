import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-app-bar.js';
import type { WarAppBar } from './war-app-bar.js';

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.style.scrollPaddingTop = '';
});

async function make(props: Partial<WarAppBar>) {
  const bar = Object.assign(
    document.createElement('war-app-bar') as WarAppBar,
    props,
  );
  document.body.append(bar);
  await bar.updateComplete;
  return bar;
}

describe('war-app-bar behaviour loaded when turned on', () => {
  it('syncs the page scroll padding and restores it when turned off', async () => {
    const bar = await make({ syncScrollPadding: true });
    const root = document.documentElement;
    await vi.waitFor(() => expect(root.style.scrollPaddingTop).not.toBe(''));
    bar.syncScrollPadding = false;
    await bar.updateComplete;
    expect(root.style.scrollPaddingTop).toBe('');
  });

  it('gives the toolbar a single tab stop once set later', async () => {
    const bar = await make({
      actions: [
        { id: 'a', label: 'Add' },
        { id: 'b', label: 'Bin' },
      ],
    });
    bar.toolbarNavigation = true;
    await vi.waitFor(() => {
      const stops = [
        ...bar.shadowRoot!.querySelectorAll<HTMLElement>(
          '[part="inner"] :is(button, a[href], input)',
        ),
      ].filter((item) => item.tabIndex === 0);
      expect(stops).toHaveLength(1);
    });
  });
});
