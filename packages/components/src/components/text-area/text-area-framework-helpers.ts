export {
  TEXT_AREA_SLOTS,
  textAreaEventNames,
  listenTextArea,
} from './text-area-framework-events.js';
export type {
  WarTextAreaSlotName,
  WarTextAreaEventMap,
  WarTextAreaEventName,
  WarTextAreaEventDetail,
} from './text-area-framework-events.js';
export {
  textAreaStringAdapter,
  textAreaRowAdapter,
} from './text-area-framework-adapters.js';
export type {
  WarTextAreaBinding,
  WarTextAreaAdapter,
  WarTextAreaRowAdapterFields,
} from './text-area-framework-adapters.js';
export {
  textAreaApiResponseAdapter,
  textAreaDataAdapter,
} from './text-area-framework-api-adapter.js';
export type { WarTextAreaApiResponseAdapterOptions } from './text-area-framework-api-adapter.js';
export {
  applyTextAreaBinding,
  readTextAreaBinding,
  bindTextAreaAdapter,
} from './text-area-framework-binding.js';
export {
  TEXT_AREA_FORM_RECIPES,
  createTextAreaFormBinding,
} from './text-area-framework-form.js';
export type {
  WarTextAreaFormSnapshot,
  WarTextAreaFormBindingOptions,
  WarTextAreaFormRecipe,
} from './text-area-framework-form.js';
export {
  renderTextAreaHtml,
  resolvePortalContainer,
  WAR_TEXT_AREA_BUNDLE_MODULES,
  getTextAreaCdnUrl,
} from './text-area-framework-ssr.js';
export type {
  WarTextAreaSsrOptions,
  WarTextAreaBundleModuleInfo,
} from './text-area-framework-ssr.js';
