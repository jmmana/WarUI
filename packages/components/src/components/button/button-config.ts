import { loadClassFeature, type WarFeatures } from '../../base/features.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import {
  isPlainObject,
  parseJsonAttr,
  type WarButtonBreakpointMap,
  type WarButtonBreakpoints,
  type WarButtonContentAlign,
  type WarButtonDensity,
  type WarButtonHitArea,
  type WarButtonHitAreaPointer,
  type WarButtonOverflow,
  type WarButtonShape,
  type WarButtonSize,
} from './button-layout.js';

import { emitConfigChange } from '../../functions/data/emit-config-change.js';
export { syncButtonConfigWatcher } from '../../functions/data/sync-button-config-watcher.js';
export { resolveButtonProviderConfig } from '../../functions/data/resolve-button-provider-config.js';

export interface WarButtonConfigDefaults {
  size?: WarButtonSize;
  density?: WarButtonDensity | WarButtonBreakpointMap<WarButtonDensity>;
  shape?: WarButtonShape | WarButtonBreakpointMap<WarButtonShape>;
  hitArea?: WarButtonHitArea;
  hitAreaPointer?: WarButtonHitAreaPointer;
  fullWidth?: boolean | WarButtonBreakpointMap<boolean>;
  contentAlign?:
    WarButtonContentAlign | WarButtonBreakpointMap<WarButtonContentAlign>;
  overflow?: WarButtonOverflow | WarButtonBreakpointMap<WarButtonOverflow>;
  breakpoints?: WarButtonBreakpoints;
  containerBreakpoints?: WarButtonBreakpoints;
  /** Attribute that receives `testId`; defaults to `data-testid`. */
  testIdAttribute?: string;
}

export interface ResolvedButtonProviderConfig extends WarButtonConfigDefaults {
  readonly hasGlobalCircleShape: boolean;
}

export const PROVIDER_TAGS = new Set(['war-config-provider', 'war-ui-config']);
export const CONFIG_ATTRS = [
  'button',
  'size',
  'density',
  'shape',
  'hit-area',
  'hit-area-pointer',
  'full-width',
  'content-align',
  'overflow',
  'breakpoints',
  'container-breakpoints',
  'data-war-density',
] as const;

export const listeners = new Set<() => void>();

interface ConfigWatcher {
  listeners: Set<() => void>;
  observer: MutationObserver | undefined;
  observed: WeakSet<Element>;
  unsubscribeDirect: () => void;
  unsubscribeGlobal: () => void;
}

export const docWatchers = new WeakMap<Document, ConfigWatcher>();
