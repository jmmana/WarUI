import { msg } from './search-box-api.js';
import { MAX_IMAGE_BYTES } from './search-box-constants.js';
import type { SearchBoxHost } from './search-box-host.js';

/** Executes releaseImage for WarSearchBox. */
export function releaseImage(host: SearchBoxHost): void {
  if (host.image) URL.revokeObjectURL(host.image.url);
  host.image = undefined;
}

/** Executes attachImage for WarSearchBox. */
export function applyImageAttachment(host: SearchBoxHost, file: File): boolean {
  if (!file.type.startsWith('image/') || file.size > MAX_IMAGE_BYTES) {
    host.status = msg(host, 'searchBoxImageRejected');
    return false;
  }
  releaseImage(host);
  host.image = { file, url: URL.createObjectURL(file) };
  host.status = msg(host, 'searchBoxImageAttached', { name: file.name });
  host.emit('image', { file });
  return true;
}

/** Executes clearImage for WarSearchBox. */
export function applyClearedImage(host: SearchBoxHost): void {
  if (!host.image) return;
  releaseImage(host);
  host.emit('image', { file: null });
}

export {
  toggleVoice as toggleVoice,
  closeVoice as stopVoice,
  handleImageScan as scanImage,
  toggleBuilder as toggleBuilder,
  render as renderBuilderPanel,
} from './features/media.js';

export { setRange } from './features/dates.js';
