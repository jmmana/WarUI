import { defineWarGrid } from '@warlockcode/warui-core';
import { WarGrid as GeneratedWarGrid } from './generated/WarGrid.js';

/**
 * The generated wrapper, registering `<war-grid>` when first used: the package
 * is side-effect free, so a bare registration import could be dropped.
 */
export const WarGrid = {
  ...GeneratedWarGrid,
  setup(props, context) {
    defineWarGrid();
    return GeneratedWarGrid.setup?.(props, context);
  },
} as typeof GeneratedWarGrid;
