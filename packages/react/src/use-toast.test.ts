import { createElement, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import { resetWarToast } from '@warlockcode/warui';
import { WarToasterProvider, useToast, useToasterState } from './use-toast.js';

describe('TOAS-A10-F03 React adapter', () => {
  afterEach(() => resetWarToast());
  it('reads and writes the nearest toaster through hooks', async () => {
    let count = -1;
    const Probe = (): ReactElement => {
      const toast = useToast();
      count = useToasterState().length;
      if (count === 0) toast.success('Saved', { duration: 0 });
      return createElement('span');
    };
    const root = createRoot(document.createElement('div'));
    root.render(
      createElement(
        WarToasterProvider,
        { toasterId: 'react-a' },
        createElement(Probe),
      ),
    );
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(count).toBe(1);
    root.unmount();
  });
});
