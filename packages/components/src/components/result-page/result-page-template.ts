/** Names this file exported before the view moved to result-page-view.ts and the lazy parts to features/; nothing in the core imports it. */
export {
  resolveResultPageView,
  renderCodeRow,
  renderMessage,
  renderResultPage,
  type ResultPageView,
} from './result-page-view.js';
export { render as renderMetaList, formatMetaValue } from './features/meta.js';
export { renderActionContent } from './features/actions.js';
