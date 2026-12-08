// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-select.js';
import type { WarSelect } from './war-select.js';

describe('war-select after the environment is torn down', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    document.body.replaceChildren();
  });

  it('renders a pending update without the DOM globals', async () => {
    const select = document.createElement('war-select') as WarSelect;
    select.multiple = true;
    select.options = [{ value: 'a', label: 'A' }];
    select.value = ['a'];
    document.body.append(select);
    await select.updateComplete;

    vi.stubGlobal('getComputedStyle', undefined);
    select.requestUpdate();
    await expect(select.updateComplete).resolves.toBeDefined();
  });
});
