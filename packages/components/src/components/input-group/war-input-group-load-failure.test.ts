import { afterEach, describe, expect, it, vi } from 'vitest';
import { WarInputGroup } from './war-input-group.js';

afterEach(() => document.body.replaceChildren());

describe('input-group when the actions code cannot load', () => {
  it('fails the action visibly, never resolves submit(), and loads on a later call', async () => {
    const feature = WarInputGroup.features!.actions!;
    const load = feature.load;
    let isOffline = true;
    feature.load = () => (isOffline ? Promise.reject(new Error('offline')) : load());
    const group = document.createElement('war-input-group') as WarInputGroup;
    const failed = vi.fn();
    group.addEventListener('war-error', failed);
    document.body.append(group);
    await group.updateComplete;

    await group.run('clear');
    expect(failed).toHaveBeenCalledTimes(1);
    await expect(group.submit()).rejects.toThrow('could not be loaded');
    await expect(group.copy()).rejects.toThrow('could not be loaded');
    await expect(group.generate()).rejects.toThrow('could not be loaded');
    await expect(group.retry()).rejects.toThrow('could not be loaded');
    expect(failed).toHaveBeenCalledTimes(5);

    isOffline = false;
    group.generator = () => 'abc';
    await group.run('generate');
    expect(group.value).toContain('abc');
  });
});
