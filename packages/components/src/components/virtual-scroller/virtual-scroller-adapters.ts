/**
 * Framework adapters (A13). Every adapter is a thin layer over the headless
 * core and imports no framework: the pieces a framework supplies (an owner,
 * a zone, a scope) are passed in as plain functions.
 */

export {
  type WarVirtualScrollerBinding,
  type WarVirtualScrollerBindingSnapshot,
  createWarVirtualScrollerBinding,
} from './virtual-scroller-binding.js';
export {
  type WarVirtualScrollerReactApi,
  createWarReactAdapter,
} from './virtual-scroller-adapters-react.js';
export {
  type WarAngularAdapterOptions,
  type WarSignal,
  type WarViewCache,
  type WarVirtualForContext,
  type WarVirtualScrollerAngularApi,
  createWarAngularAdapter,
  createWarSignal,
  createWarViewCache,
  warVirtualForContext,
} from './virtual-scroller-adapters-angular.js';
export {
  type WarVirtualScrollerVueApi,
  type WarVueAdapterOptions,
  createWarVueAdapter,
} from './virtual-scroller-adapters-vue.js';
export {
  type WarSvelteActionParams,
  type WarSvelteStore,
  type WarVirtualScrollerSvelteApi,
  createWarSvelteAdapter,
} from './virtual-scroller-adapters-svelte.js';
export {
  type WarSolidOwner,
  type WarVirtualScrollerSolidApi,
  createWarSolidAdapter,
} from './virtual-scroller-adapters-solid.js';
