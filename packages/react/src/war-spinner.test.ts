import { act, createElement, StrictMode, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import '@warlockcode/warui/components/spinner/war-spinner';
import { WarSpinner } from './war-spinner.js';
import { useSpinner, type UseSpinnerResult } from './use-spinner.js';
import { WarUIConfigProvider } from './war-ui-config.js';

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
    async unmount() {
      await act(async () => {
        root.unmount();
        await Promise.resolve();
      });
      container.remove();
    },
  };
}

beforeAll(() => {
  if (!customElements.get('checkout-spinner')) {
    customElements.define('checkout-spinner', class extends HTMLElement {});
  }
});

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});

describe('SPIN-A08-F02 React <WarSpinner>', () => {
  it('syncs props, supports JSX label/indicator slots, and emits onCancel in StrictMode', async () => {
    const onCancel = vi.fn();
    const mounted = await renderReact(
      createElement(
        StrictMode,
        null,
        createElement(WarSpinner, {
          spinning: true,
          determinate: true,
          value: 42,
          cancelable: true,
          label: createElement(
            'strong',
            { 'data-testid': 'jsx-label' },
            'Uploading files...',
          ),
          indicator: createElement('svg', {
            'data-testid': 'jsx-indicator',
            viewBox: '0 0 10 10',
          }),
          onCancel,
        }),
      ),
    );

    const el = mounted.container.querySelector('war-spinner') as HTMLElement & {
      spinning: boolean;
      value: number;
      updateComplete: Promise<unknown>;
    };
    expect(el).not.toBeNull();
    await act(async () => {
      await el.updateComplete;
    });
    expect(el.spinning).toBe(true);
    expect(el.value).toBe(42);
    expect(
      mounted.container.querySelector('[slot="label"] [data-testid="jsx-label"]')
        ?.textContent,
    ).toBe('Uploading files...');
    expect(
      mounted.container.querySelector(
        '[slot="indicator"] [data-testid="jsx-indicator"]',
      ),
    ).not.toBeNull();

    const cancelBtn = el.shadowRoot?.querySelector(
      '[part~="cancel"]',
    ) as HTMLButtonElement | null;
    expect(cancelBtn).not.toBeNull();
    cancelBtn?.click();
    expect(onCancel).toHaveBeenCalledTimes(1);

    await mounted.unmount();
  });

  it('releases fullscreen inert lock on unmount', async () => {
    const sibling = document.createElement('button');
    sibling.textContent = 'Background Action';
    document.body.append(sibling);

    const mounted = await renderReact(
      createElement(WarSpinner, {
        mode: 'fullscreen',
        loading: true,
        blockInteraction: true,
        label: 'Saving...',
      }),
    );
    const el = mounted.container.querySelector('war-spinner') as HTMLElement & {
      updateComplete: Promise<unknown>;
    };
    await act(async () => {
      await el.updateComplete;
    });
    expect(sibling.hasAttribute('inert')).toBe(true);

    await mounted.unmount();
    expect(sibling.hasAttribute('inert')).toBe(false);
  });
});

describe('SPIN-A08-F03 React useSpinner()', () => {
  it('tracks isLoading/progress/error, ignores stale superseded runs, and cleans up on unmount', async () => {
    vi.useFakeTimers();
    let api!: UseSpinnerResult;
    function Host() {
      api = useSpinner();
      return createElement(WarSpinner, {
        spinning: api.isLoading,
        determinate: api.progress !== undefined,
        value: api.progress ?? 0,
      });
    }

    const mounted = await renderReact(createElement(Host));
    expect(api.isLoading).toBe(false);
    expect(api.progress).toBeUndefined();
    expect(api.error).toBeUndefined();

    let resolveFirst!: (v: string) => void;
    const firstPromise = new Promise<string>((res) => {
      resolveFirst = res;
    });
    let firstTask!: Promise<string>;
    act(() => {
      firstTask = api.run(firstPromise);
    });
    expect(api.isLoading).toBe(true);

    let resolveSecond!: (v: string) => void;
    let secondTask!: Promise<string>;
    act(() => {
      secondTask = api.run(async ({ setProgress }) => {
        setProgress(60);
        return await new Promise<string>((res) => {
          resolveSecond = res;
        });
      });
    });
    expect(api.progress).toBe(60);

    await act(async () => {
      resolveFirst('stale');
      await firstTask;
    });
    expect(api.isLoading).toBe(true);

    await act(async () => {
      resolveSecond('fresh');
      await secondTask;
    });
    expect(api.isLoading).toBe(false);
    expect(api.error).toBeUndefined();

    await act(async () => {
      await expect(
        api.run(Promise.reject(new Error('Network down'))),
      ).rejects.toThrow('Network down');
    });
    expect(api.isLoading).toBe(false);
    expect((api.error as Error).message).toBe('Network down');

    act(() => {
      api.reset();
    });
    expect(api.progress).toBeUndefined();
    expect(api.error).toBeUndefined();

    let resolvePending!: () => void;
    const pending = new Promise<void>((res) => {
      resolvePending = res;
    });
    act(() => {
      void api.run(pending);
    });
    await mounted.unmount();
    resolvePending();
    await Promise.resolve();
  });
});

describe('SPIN-A08-F10 & F11 React WarUIConfigProvider', () => {
  it('propagates defaults, supports nested override, and routes tagPrefix', async () => {
    const mounted = await renderReact(
      createElement(
        WarUIConfigProvider,
        { size: 'lg', variant: 'success', tagPrefix: 'checkout' },
        createElement(WarSpinner, { 'data-testid': 'outer' }),
        createElement(
          WarUIConfigProvider,
          { size: 'xs', locale: 'es' },
          createElement(WarSpinner, { 'data-testid': 'inner' }),
        ),
      ),
    );

    const outer = mounted.container.querySelector('[data-testid="outer"]');
    const inner = mounted.container.querySelector('[data-testid="inner"]');
    expect(outer?.tagName.toLowerCase()).toBe('checkout-spinner');
    expect(inner?.tagName.toLowerCase()).toBe('checkout-spinner');

    const configs = mounted.container.querySelectorAll('war-ui-config');
    expect(configs).toHaveLength(2);
    expect(configs[0]?.getAttribute('size')).toBe('lg');
    expect(configs[1]?.getAttribute('size')).toBe('xs');
    expect(configs[1]?.getAttribute('variant')).toBe('success');
    expect(configs[1]?.getAttribute('locale')).toBe('es');

    await mounted.unmount();
  });
});
