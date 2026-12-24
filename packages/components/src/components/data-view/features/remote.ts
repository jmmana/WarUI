export { request, retryDelay } from '../remote-request.js';
export { remoteAdd, remoteUpdate, remoteRemove, bindStream } from '../remote-mutations.js';
export {
  loadGroup,
  renderGroupRows,
  loadFacetOptions,
} from '../data-view-remote-groups.js';
import { registerDataViewFeatures } from '../features.js';
import { applySettle, loadFromProvider } from '../remotecalls.js';

registerDataViewFeatures({ applySettle, loadFromProvider });

// An export of this file's own keeps its registration in a bundle: the ones above are passed through.
export const remoteParts = [applySettle, loadFromProvider] as const;
