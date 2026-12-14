import { describe, expect, it } from 'vitest';
import {
  gridKitMissingFeatures,
  gridKitPackageName,
  gridKitRenderer,
  gridRegisterKit,
} from './ui-kit-registry.js';

describe('ui kits', () => {
  it('complete kit', () => {
    gridRegisterKit({
      library: 'mui',
      theming: 'library',
      provides: {
        menus: 'MuiMenu',
        editors: 'MuiInput',
        toolbar: 'MuiToolbar',
        pager: 'MuiPagination',
      },
    });
    expect(gridKitMissingFeatures('mui')).toEqual([]);
    expect(gridKitRenderer('mui', 'pager')).toBe('MuiPagination');
  });
  it('incomplete and unknown kits report missing', () => {
    gridRegisterKit({
      library: 'half',
      theming: 'library',
      provides: { menus: 'M' },
    });
    expect(gridKitMissingFeatures('half')).toEqual([
      'editors',
      'toolbar',
      'pager',
    ]);
    expect(gridKitMissingFeatures('none')).toHaveLength(4);
  });
  it('package name', () =>
    expect(gridKitPackageName('antd')).toBe('@warui/grid-kit-antd'));
});
