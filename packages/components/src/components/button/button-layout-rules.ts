/**
 * Rules the layout features share: the value a prop takes once provider
 * defaults apply, its base (no breakpoint) value, and the repair of unknown
 * values with a development warning. Imported only by layout features.
 */







export { getLayoutValue } from '../../functions/layout/get-layout-value.js';
export { getBaseLayoutValue } from '../../functions/layout/get-base-layout-value.js';
export { parseButtonSize } from '../../functions/layout/parse-button-size.js';
export { emitBreakpointKeyWarnings } from '../../functions/layout/emit-breakpoint-key-warnings.js';
export { applyLayoutFallback } from '../../functions/layout/apply-layout-fallback.js';

export type LayoutProp =
  | 'size'
  | 'density'
  | 'shape'
  | 'fullWidth'
  | 'contentAlign'
  | 'overflow'
  | 'hitArea'
  | 'hitAreaPointer';
