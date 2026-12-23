/** WarSplitButton with every feature loaded synchronously. */
import { provideFeatures } from '../../base/features.js';
import { WarSplitButton } from './war-split-button.js';
import { setPopoverSurface } from '../popover/popover-surface-loader.js';
import * as surface from '../popover/popover-surface.js';
import { setDropdownKeys } from '../dropdown/dropdown-keys-loader.js';
import * as keys from '../dropdown/dropdown-keys.js';
import * as actions from './features/actions.js';
import * as announce from './features/announce.js';
import * as hooks from './features/hooks.js';
import * as persist from './features/persist.js';
import * as shortcut from './features/shortcut.js';

setPopoverSurface(surface);
setDropdownKeys(keys);

provideFeatures(WarSplitButton, {
  actions,
  announce,
  hooks,
  persist,
  shortcut,
});

export * from './war-split-button.js';
