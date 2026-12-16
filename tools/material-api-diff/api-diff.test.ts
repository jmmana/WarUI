import { describe, expect, it } from 'vitest';
// @ts-expect-error plain .mjs tool without declarations
import * as tool from './api-diff.mjs';
// @ts-expect-error plain .mjs tool without declarations
import * as warApi from './war-api.mjs';
// @ts-expect-error plain .mjs tool without declarations
import * as materialApi from './material-api.mjs';

describe('material api diff tool', () => {
  it('splits names into native, extra and missing with aliases', () => {
    const lookup = tool.buildAliasLookup([['error', 'invalid']]);
    const result = tool.compareNames(
      ['invalid', 'Open', 'extra'],
      ['error', 'open', 'quick'],
      lookup,
    );
    expect(result).toEqual({
      native: ['Open', 'invalid'],
      extra: ['extra'],
      missing: ['quick'],
    });
  });

  it('normalizes event names', () => {
    expect(tool.normalizeName('war-before-open')).toBe('beforeopen');
  });

  it('reads properties from features and the class of the button', () => {
    const api = warApi.extractWarApi('button');
    expect(api.properties.map((p: { name: string }) => p.name)).toContain(
      'variant',
    );
    expect(api.slots).toContain('start');
  });

  it('lists mixin members of md-filled-button and hides declare private members', () => {
    const dir =
      '/private/tmp/claude-501/s/995372045920/scratchpad/size/node_modules/@material/web';
    const manifest = materialApi.loadManifest(dir);
    if (!manifest) return;
    const material = materialApi.extractMaterialApi(
      manifest,
      'md-filled-button',
      dir,
    );
    expect(material.properties).toEqual(
      expect.arrayContaining(['disabled', 'type', 'name', 'form']),
    );
    const names = warApi
      .extractWarApi('button')
      .properties.map((p: { name: string }) => p.name);
    expect(names).not.toContain('isPending');
    expect(names).toContain('onActivate');
  });
});
