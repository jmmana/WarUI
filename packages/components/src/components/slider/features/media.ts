/** Slider media element sync (`media`), loaded on demand so other sliders do not pay for it. */
export {
  syncAttachMediaElement,
  closeMediaElement,
  syncToMediaVolume,
  syncMutedToMedia,
  handleCommitMediaSeek,
  handleMediaVolumeChange,
  handleMediaTimeUpdate,
  handleMediaProgress,
  handleMediaDurationChange,
} from '../slider-media.js';
