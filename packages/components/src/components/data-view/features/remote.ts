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
