/** WarBreadcrumb with every feature loaded synchronously. */
import { provideFeatures } from '../../base/features.js';
import { WarBreadcrumb } from './war-breadcrumb.js';
import * as dragDrop from './features/drag-drop.js';
import * as editor from './features/editor.js';
import * as labels from './features/labels.js';
import * as menu from './features/menu.js';
import * as sections from './features/sections.js';
import * as shortcutHelp from './features/shortcut-help.js';
import * as tooltip from './features/tooltip.js';

provideFeatures(WarBreadcrumb, {
  dragDrop,
  editor,
  labels,
  menu,
  sections,
  shortcutHelp,
  tooltip,
});
