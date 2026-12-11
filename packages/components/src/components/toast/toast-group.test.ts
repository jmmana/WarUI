import { afterEach, describe, expect, it } from 'vitest';
import './war-toaster.js';
import { createToaster, resetWarToast } from './toast-store.js';
import type { WarToaster } from './war-toaster.js';

describe('group summaries', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    resetWarToast();
  });
  const setup = async (maxVisible = 2) => {
    const toaster = document.createElement('war-toaster') as WarToaster;
    toaster.toasterId = 'g';
    toaster.groupThreshold = 2;
    toaster.maxVisible = maxVisible;
    document.body.append(toaster);
    await toaster.updateComplete;
    return { toaster, store: createToaster({ id: 'g' }) };
  };
  it('merges members into one summary that counts as one slot', async () => {
    const { toaster, store } = await setup();
    store.show('Build failed', { duration: 0 });
    for (let i = 0; i < 4; i += 1)
      store.show(`Comment ${i}`, { duration: 0, groupId: 'comments' });
    await new Promise((resolve) => setTimeout(resolve, 0));
    await toaster.updateComplete;
    const root = toaster.shadowRoot!;
    expect(root.querySelectorAll('[part~="summary"]')).toHaveLength(1);
    expect(root.querySelector('[part~="summary"]')!.textContent).toContain(
      '4 new comments',
    );
    expect(
      store.getAll().filter((toast) => toast.state === 'queued'),
    ).toHaveLength(0);
  });
  it('expands to the members and reports the change', async () => {
    const { toaster, store } = await setup(5);
    store.show('A', { duration: 0, groupId: 'c' });
    store.show('B', { duration: 0, groupId: 'c' });
    await new Promise((resolve) => setTimeout(resolve, 0));
    await toaster.updateComplete;
    const seen: boolean[] = [];
    toaster.addEventListener('war-toaster-group-change', (event) =>
      seen.push((event as CustomEvent<{ expanded: boolean }>).detail.expanded),
    );
    toaster.expandGroup('c');
    await toaster.updateComplete;
    expect(
      toaster.shadowRoot!.querySelectorAll('[part~="summary"]'),
    ).toHaveLength(0);
    expect(
      toaster.shadowRoot!.querySelectorAll('[part~="toast"]'),
    ).toHaveLength(2);
    expect(seen).toEqual([true]);
  });
});
