// Loads every lazy part of <war-grid> up front, so options apply at once.
import * as changes from './element-changes.js';
import * as chrome from './element-chrome.js';
import { palettePart, panelsPart } from './element-workspace.js';
import * as palette from './workspace-palette.js';
import * as panels from './workspace-panels.js';
import * as grouping from './element-grouping.js';
import * as spreadsheet from './element-spreadsheet.js';
import * as serverBlocks from './element-server-blocks.js';
import * as serverExtras from './element-server-extras.js';
import * as sync from './element-sync.js';
import * as tree from './element-tree.js';
import * as validation from './element-validation.js';
import { provideGridFeatures } from './element.js';

provideGridFeatures({ validation, changes, grouping, tree, spreadsheet,
  sync,
  serverBlocks,
  serverExtras,
  chrome,
});
palettePart.provide(palette);
panelsPart.provide(panels);

export * from './element.js';
