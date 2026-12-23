import { describe, expect, it } from 'vitest';
import { TreeModelReading } from './tree-model-reading.js';
import { TreeModel } from './tree-model.js';

describe('TreeModel.upgrade', () => {
  // The upgrade only swaps the prototype: a field declared in the transaction,
  // move or full classes would be missing on an upgraded model.
  it('gives the full model no field a reading model lacks', () => {
    const host = {} as ConstructorParameters<typeof TreeModel>[0];
    const names = (model: object) => Object.getOwnPropertyNames(model).sort();
    expect(names(new TreeModel(host))).toEqual(
      names(new TreeModelReading(host)),
    );
  });
});
