/** WarCopyButton with every feature loaded synchronously. */
import { provideFeatures } from '../../base/features.js';
import { WarCopyButton } from './war-copy-button.js';
import * as adorn from './features/adorn.js';
import * as beforeCopy from './features/before-copy.js';
import * as clear from './features/clear.js';
import * as confirm from './features/confirm.js';
import * as theme from './features/theme.js';
import * as toast from './features/toast.js';

provideFeatures(WarCopyButton, { adorn, beforeCopy, clear, confirm, theme, toast });

export * from './war-copy-button.js';
