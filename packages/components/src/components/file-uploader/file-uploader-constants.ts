export const BACKGROUND_PREFIX = 'war-upload:';

// Loaded on first use: most uploaders never run in the background.
export const defaultRegistration = async () =>
  (await import('./background.js')).defaultRegistration();

export const stopStream = (stream: MediaStream | undefined): void => {
  for (const track of stream?.getTracks() ?? []) track.stop();
};

export const CAPTURE_KEYS = {
  photo: 'filePhoto',
  video: 'fileVideo',
  audio: 'fileAudio',
  screenshot: 'fileScreenshot',
  screen: 'fileScreen',
} as const;

/** Custom properties the uploader reads. */
export const STATUS_KEYS = {
  checking: 'fileChecking',
  paused: 'filePaused',
  pending: 'filePending',
  uploading: 'fileUploading',
  verifying: 'fileVerifying',
  done: 'fileDone',
  error: 'fileError',
} as const;

export const TOKENS = [
  '--war-uploader-radius',
  '--war-uploader-border-color',
  '--war-uploader-accent',
  '--war-uploader-surface',
  '--war-uploader-row-gap',
  '--war-uploader-font-size',
];

export const RETRY_STATUSES = [0, 408, 429, 500, 502, 503, 504];
