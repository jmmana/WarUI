import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WarInputGroup } from './war-input-group.js';
import './war-input-group.js';

afterEach(() => document.body.replaceChildren());

describe('input-group actions called right after creation', () => {
  it('runs, copies and fills before any on-demand module has loaded', async () => {
    const group = document.createElement('war-input-group') as WarInputGroup;
    const write = vi.fn().mockResolvedValue(undefined);
    group.writeClipboard = write;
    group.generator = () => 'abc';
    document.body.append(group);
    await group.run('generate');
    expect(group.value).toContain('abc');
    await group.copy();
    expect(write).toHaveBeenCalled();
    await group.submit();
    await expect(group.retry()).resolves.toBeUndefined();
  });
});

describe('input-group copy button', () => {
  it('reaches writeClipboard within the click once the control has settled', async () => {
    const group = document.createElement('war-input-group') as WarInputGroup;
    const write = vi.fn().mockResolvedValue(undefined);
    group.copyable = true;
    group.writeClipboard = write;
    document.body.append(group);
    await group.updateComplete;
    group.shadowRoot!.querySelector<HTMLButtonElement>('[data-action="copy"]')!.click();
    // No await between the click and this check: Safari needs the user gesture.
    expect(write).toHaveBeenCalledOnce();
  });
});
