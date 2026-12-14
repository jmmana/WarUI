import { describe, expect, it } from 'vitest';
import { gridPopupScopeAttributes, gridResolveScope } from './theme-scopes.js';

describe('scopes', () => {
  const page = { theme: 'dark' };
  const panel = { density: 'compact', parent: page };
  it('nearest ancestor wins, nested independently', () => {
    expect(gridResolveScope({ parent: panel })).toEqual({
      theme: 'dark',
      density: 'compact',
    });
    expect(gridResolveScope({ theme: 'light', parent: panel })).toEqual({
      theme: 'light',
      density: 'compact',
    });
  });
  it('explicit option wins', () =>
    expect(
      gridResolveScope({ parent: panel }, { theme: 'high-contrast' }).theme,
    ).toBe('high-contrast'));
  it('popup carries grid scope', () =>
    expect(gridPopupScopeAttributes({ parent: panel })).toEqual({
      'data-war-theme': 'dark',
      'data-war-density': 'compact',
    }));
});
