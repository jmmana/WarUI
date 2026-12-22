import { describe, expect, it, vi } from 'vitest';
import { TreeModelReading } from './tree-model-reading.js';
import * as runner from './tree-model-runner.js';

function createModel(loadChildren: () => Promise<unknown[]>): TreeModelReading {
  const model = new TreeModelReading({
    emit: () => true,
    warn: () => undefined,
    changed: () => undefined,
  });
  model.opt = { idField: 'id', hasChildrenField: 'more', loadChildren };
  model.bind([{ id: 'p', more: true }]);
  return model;
}

describe('children loading with its code on demand', () => {
  it('ends in the error state when the code cannot load', async () => {
    const getRunner = vi.spyOn(runner, 'getRunner').mockReturnValue(undefined);
    const loadRunner = vi.spyOn(runner, 'loadRunner').mockRejectedValue(new Error('offline'));
    const load = vi.fn(() => Promise.resolve([{ id: 'k' }]));
    const model = createModel(load);
    const run = model.loadNode(model.getNode('p')!);
    expect(load).toHaveBeenCalledTimes(1);
    await run;
    expect(model.getNode('p')!.loadState).toBe('error');
    getRunner.mockRestore();
    loadRunner.mockRestore();
    await model.loadNode(model.getNode('p')!);
    expect(model.getNode('k')).toBeDefined();
  });

  it('drops a page whose load was aborted while the code was on its way', async () => {
    const model = createModel(() => Promise.resolve([{ id: 'k' }]));
    const node = model.getNode('p')!;
    const run = model.loadNode(node);
    model.abortLoad(node, 'collapsed');
    await run;
    expect(model.getNode('k')).toBeUndefined();
    expect(node.loadState).toBe('idle');
  });
});
