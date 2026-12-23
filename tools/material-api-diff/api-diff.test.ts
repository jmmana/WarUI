import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
// @ts-expect-error plain .mjs tool without declarations
import * as tool from './api-diff.mjs';
// @ts-expect-error plain .mjs tool without declarations
import * as warApi from './war-api.mjs';
// @ts-expect-error plain .mjs tool without declarations
import * as materialApi from './material-api.mjs';

const materialDir: string =
  process.env.MATERIAL_WEB_DIR ??
  fileURLToPath(new URL('../../node_modules/@material/web', import.meta.url));
const manifest = materialApi.loadManifest(materialDir);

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

  it('hides private members and keeps on* callbacks of the button', () => {
    const names = warApi
      .extractWarApi('button')
      .properties.map((p: { name: string }) => p.name);
    expect(names).not.toContain('isPending');
    expect(names).toContain('onActivate');
  });

  it.skipIf(!manifest)('lists mixin members of md-filled-button', () => {
    const material = materialApi.extractMaterialApi(
      manifest,
      'md-filled-button',
      materialDir,
    );
    expect(material.properties).toEqual(
      expect.arrayContaining(['disabled', 'type', 'name', 'form']),
    );
  });
});
