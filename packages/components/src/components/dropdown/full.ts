/** WarDropdown with every feature loaded synchronously. */
import * as floating from '../../controllers/overlay/floating-library.js';
import { setFloatingLibrary } from '../../controllers/overlay/floating-loader.js';
import { provideFeatures } from '../../base/features.js';
import { WarDropdown } from './war-dropdown.js';
import { setDropdownKeys } from './dropdown-keys-loader.js';
import * as keys from './dropdown-keys.js';
import { setPopoverSurface } from '../popover/popover-surface-loader.js';
import * as surface from '../popover/popover-surface.js';
import * as drag from '../popover/features/drag.js';
import * as footer from '../popover/features/footer.js';
import * as items from '../popover/features/items.js';
import * as picker from '../popover/features/picker.js';
import * as theme from '../popover/features/theme.js';
import * as bar from './features/bar.js';
import * as reorder from './features/reorder.js';
import * as remote from './features/remote.js';
import * as search from './features/search.js';
import * as storage from './features/storage.js';
import * as theming from './features/theming.js';
import * as virtual from './features/virtual.js';

setFloatingLibrary(floating);
setPopoverSurface(surface);
setDropdownKeys(keys);

provideFeatures(WarDropdown, {
  drag,
  footer,
  items,
  picker,
  theme,
  bar,
  remote,
  reorder,
  search,
  storage,
  theming,
  virtual,
});

export * from './war-dropdown.js';
