import {
  act,
  createElement,
  StrictMode,
  startTransition,
  useState,
  type ReactNode,
} from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import '@warlockcode/warui/components/masonry/war-masonry';
import type { WarMasonry as WarMasonryElement } from '@warlockcode/warui';
import { WarMasonry } from './generated/WarMasonry.js';
import { useMasonry, type UseMasonryResult } from './use-masonry.js';

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

async function renderReact(node: ReactNode) {
  const container = document.createElement('div');
  document.body.append(container);
  const root = createRoot(container);
  await act(async () => {
    root.render(node);
    await Promise.resolve();
  });
  return {
    container,
    async rerender(next: ReactNode) {
      await act(async () => {
        root.render(next);
        await Promise.resolve();
      });
    },
    async unmount() {
      await act(async () => {
        root.unmount();
        await Promise.resolve();
      });
    },
  };
}

afterEach(() => document.body.replaceChildren());

const keys = (el: Element) =>
  [...el.shadowRoot!.querySelectorAll('.item')].map((n) =>
    n.getAttribute('data-key'),
  );

describe('MSNRY-A08-F01 React <WarMasonry> and useMasonry', () => {
  it('the items prop drives the rendered items, also in Strict Mode', async () => {
    const mounted = await renderReact(
      createElement(
        StrictMode,
        null,
        createElement(WarMasonry, {
          items: [
            { id: 1, title: 'One' },
            { id: 2, title: 'Two' },
          ],
        }),
      ),
    );
    const el = mounted.container.querySelector(
      'war-masonry',
    ) as WarMasonryElement;
    await el.updateComplete;
    expect(keys(el)).toEqual(['1', '2']);
    await mounted.unmount();
  });

  it('stays in sync with React state, including transitions', async () => {
    let add: () => void = () => {};
    function App() {
      const [items, setItems] = useState([{ id: 1, title: 'One' }]);
      add = () =>
        startTransition(() =>
          setItems((list) => [...list, { id: list.length + 1, title: 'More' }]),
        );
      return createElement(WarMasonry, { items });
    }
    const mounted = await renderReact(createElement(App));
    const el = mounted.container.querySelector(
      'war-masonry',
    ) as WarMasonryElement;
    await el.updateComplete;
    expect(keys(el)).toEqual(['1']);
    await act(() => {
      add();
      return Promise.resolve();
    });
    await el.updateComplete;
    expect(keys(el)).toEqual(['1', '2']);
    await mounted.unmount();
  });

  it('useMasonry exposes layout() and appendItems() through a stable object', async () => {
    let hook!: UseMasonryResult;
    const seen = new Set<UseMasonryResult>();
    const onLayout = vi.fn();
    function App() {
      hook = useMasonry();
      seen.add(hook);
      return createElement(WarMasonry, {
        ref: hook.ref,
        items: [{ id: 1, title: 'One' }],
        onLayout,
      });
    }
    const mounted = await renderReact(
      createElement(StrictMode, null, createElement(App)),
    );
    const el = hook.element()!;
    await el.updateComplete;
    hook.layout();
    expect(onLayout).toHaveBeenCalled();
    hook.appendItems([{ id: 2, title: 'Two' }]);
    await el.updateComplete;
    expect(keys(el)).toEqual(['1', '2']);
    hook.layout();
    expect(hook.getItemGeometry(2)?.key).toBe('2');
    expect(hook.getColumnHeights().length).toBe(el.columnCount);
    hook.removeItem(1);
    await el.updateComplete;
    expect(keys(el)).toEqual(['2']);
    expect(seen.size).toBe(1);
    await mounted.unmount();
  });

  it('calls on an unmounted hook do nothing instead of throwing', async () => {
    let hook!: UseMasonryResult;
    function App() {
      hook = useMasonry();
      return createElement(WarMasonry, { ref: hook.ref });
    }
    const mounted = await renderReact(createElement(App));
    await mounted.unmount();
    expect(hook.element()).toBeNull();
    expect(() => hook.layout()).not.toThrow();
    expect(hook.reorder(0, 1)).toBe(false);
    expect(hook.getColumnHeights()).toEqual([]);
  });
});
