/** WarSplitButton with every feature loaded synchronously. */
import { provideFeatures } from '../../base/features.js';
import { WarSplitButton } from './war-split-button.js';
import * as actions from './features/actions.js';
import * as announce from './features/announce.js';
import * as hooks from './features/hooks.js';
import * as persist from './features/persist.js';
import * as shortcut from './features/shortcut.js';

provideFeatures(WarSplitButton, {
  actions,
  announce,
  hooks,
  persist,
  shortcut,
});

export * from './war-split-button.js';
