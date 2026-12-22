/** The `<video>` element: sources, media events, clip range and errors. */
import { loadFeature } from '../../base/features.js';
import type { VideoPlayerBase } from './video-player-base.js';
import type {
  WarVideoErrorKind,
  WarVideoSource,
} from './video-player-types.js';

const MEDIA_EVENTS = [
  'play',
  'playing',
  'pause',
  'ended',
  'timeupdate',
  'durationchange',
  'loadedmetadata',
  'waiting',
  'canplay',
  'progress',
  'seeking',
  'seeked',
  'volumechange',
  'ratechange',
  'error',
];

const ERROR_KINDS: readonly WarVideoErrorKind[] = [
  'source',
  'aborted',
  'network',
  'decode',
  'source',
];

const ERROR_TEXTS: Record<WarVideoErrorKind, string> = {
  aborted: 'videoErrorAborted',
  network: 'videoErrorNetwork',
  decode: 'videoErrorDecode',
  source: 'videoErrorSource',
};

/** What the player keeps about the attachment of one host. */
export interface MediaLink {
  /** Aborting it detaches the adapter and the source listeners. */
  abort: AbortController;
  /** The sources on the element, as text, to avoid loading them twice. */
  key: string;
  /** A position asked for before the video could take it. */
  pendingTime: number | null;
  /** Position to go back to after a retry. */
  resumeTime: number | null;
}

const links = new WeakMap<VideoPlayerBase, MediaLink>();

/** Gets the attachment record of a host. */
export function getMediaLink(host: VideoPlayerBase): MediaLink {
  let link = links.get(host);
  if (!link) {
    link = {
      abort: new AbortController(),
      key: '',
      pendingTime: null,
      resumeTime: null,
    };
    links.set(host, link);
  }
  return link;
}

/** Gets the candidate files: `sources` when set, else `src`. */
export function getSourceList(host: VideoPlayerBase): WarVideoSource[] {
  if (host.sources?.length) return [...host.sources];
  return host.src ? [{ src: host.src }] : [];
}

/** Gets the message of an error kind. */
export function getErrorText(
  host: VideoPlayerBase,
  kind: WarVideoErrorKind,
): string {
  return host.getText(ERROR_TEXTS[kind]);
}

/** Shows the error state and tells the page. */
export function handleMediaFailure(
  host: VideoPlayerBase,
  kind: WarVideoErrorKind,
  code = 0,
): void {
  if (host.state === 'error') return;
  host.state = 'error';
  host.errorKind = kind;
  host.isBuffering = false;
  host.emitPlayerEvent('error', {
    kind,
    code,
    message: getErrorText(host, kind),
  });
}

/** Takes the sources off the video and detaches the adapter. */
export function applyDetach(host: VideoPlayerBase): void {
  const link = getMediaLink(host);
  link.abort.abort();
  link.abort = new AbortController();
  link.key = '';
  const video = host.media;
  if (!video?.querySelector('source') && !video?.hasAttribute('src')) return;
  for (const child of video.querySelectorAll('source')) child.remove();
  video.removeAttribute('src');
  video.load();
}

/** Adds one `<source>` per candidate; the last one failing means all failed. */
function applyNativeSources(
  host: VideoPlayerBase,
  video: HTMLVideoElement,
  list: readonly WarVideoSource[],
): void {
  const { signal } = getMediaLink(host).abort;
  for (const [index, source] of list.entries()) {
    const element = video.ownerDocument.createElement('source');
    element.src = source.src;
    if (source.type) element.type = source.type;
    if (source.media) element.media = source.media;
    if (index === list.length - 1)
      element.addEventListener(
        'error',
        () => handleMediaFailure(host, 'source', 4),
        { signal },
      );
    video.append(element);
  }
  video.load();
}

/** True while `preload="none"` keeps the media from being requested. */
const isHeld = (host: VideoPlayerBase): boolean =>
  host.preload === 'none' && !host.isRequested;

/** Puts the current sources on the video, unless they are there or held back. */
export async function syncSources(host: VideoPlayerBase): Promise<void> {
  const video = host.media;
  if (!video || !host.isConnected) return;
  const list = getSourceList(host);
  const key = JSON.stringify([list, Boolean(host.adapter)]);
  const link = getMediaLink(host);
  if (isHeld(host) || !list.length) return applyDetach(host);
  if (link.key === key) return;
  applyDetach(host);
  link.key = key;
  video.preload = host.preload;
  if (host.adapter) {
    const feature = await loadFeature<typeof import('./features/adapter.js')>(
      host,
      'adapter',
    );
    if (link.key !== key) return;
    if (!feature) return handleMediaFailure(host, 'network');
    if (await feature.applyAdapter(host, video, list)) return;
    if (link.key !== key) return;
  }
  applyNativeSources(host, video, list);
}

/** Moves to the asked position (or the start of the clip) once it is known. */
function applyStartPosition(
  host: VideoPlayerBase,
  video: HTMLVideoElement,
): void {
  const link = getMediaLink(host);
  const target = link.pendingTime ?? link.resumeTime ?? host.startTime;
  link.pendingTime = link.resumeTime = null;
  if (target > 0) video.currentTime = target;
}

/** Stops or restarts at the end of the clip. */
function applyClipEnd(host: VideoPlayerBase, video: HTMLVideoElement): void {
  if (!(host.endTime > 0) || video.currentTime < host.endTime) return;
  if (host.loop) {
    video.currentTime = host.startTime;
    return;
  }
  if (video.paused) return;
  video.pause();
  host.state = 'ended';
  host.emitPlayerEvent('ended', getTimes(video));
}

/** Goes back to the start of the clip and plays on. */
function applyRestart(host: VideoPlayerBase, video: HTMLVideoElement): void {
  video.currentTime = host.startTime;
  void video.play()?.catch(() => {});
}

/** Gets the position and the length of the video. */
export function getTimes(video: HTMLVideoElement | null) {
  return {
    currentTime: video?.currentTime ?? 0,
    duration: video?.duration ?? NaN,
  };
}

/** Keeps the player state in step with what the video did. */
function updateState(
  host: VideoPlayerBase,
  video: HTMLVideoElement,
  type: string,
): void {
  if (type === 'play') {
    host.state = video.readyState < 3 ? 'loading' : 'playing';
    host.isBlocked = false;
  } else if (type === 'playing') {
    host.state = 'playing';
    host.isBuffering = false;
    host.errorKind = '';
  } else if (type === 'pause' && !video.ended && host.state !== 'ended') {
    // Unloading a file also pauses it: the player is then idle, not paused.
    if (host.state !== 'error' && host.state !== 'idle') host.state = 'paused';
    host.isBuffering = false;
  } else if (type === 'ended') {
    host.state = 'ended';
    host.isBuffering = false;
  } else if (type === 'waiting') host.isBuffering = true;
  else if (type === 'canplay' || type === 'seeked') host.isBuffering = false;
  else if (type === 'volumechange') {
    host.muted = video.muted;
    host.volume = video.volume;
    if (!video.muted) host.isAutoMuted = false;
  } else if (type === 'ratechange') host.playbackRate = video.playbackRate;
}

/** Handles one event of the video and sends the matching `war-` event. */
function handleMediaEvent(host: VideoPlayerBase, event: Event): void {
  const video = event.target as HTMLVideoElement;
  const { type } = event;
  if (type === 'error') {
    const code = video.error?.code ?? 0;
    if (code) handleMediaFailure(host, ERROR_KINDS[code] ?? 'source', code);
    return;
  }
  if (type === 'loadedmetadata') applyStartPosition(host, video);
  if (type === 'timeupdate') applyClipEnd(host, video);
  if (type === 'pause' && host.state === 'ended') return;
  if (type === 'ended' && host.loop && host.startTime > 0)
    return applyRestart(host, video);
  updateState(host, video, type);
  const { buffered } = video;
  host.clock = `${video.currentTime}/${video.duration}/${buffered.length}/${
    buffered.length ? buffered.end(buffered.length - 1) : 0
  }`;
  host.emitPlayerEvent(type, getTimes(video));
}

const bound = new WeakSet<HTMLVideoElement>();

/** Listens to the video once. */
export function loadMediaListeners(host: VideoPlayerBase): void {
  const video = host.media;
  if (!video || bound.has(video)) return;
  bound.add(video);
  for (const type of MEDIA_EVENTS)
    video.addEventListener(type, (event) => handleMediaEvent(host, event));
  // Tracks that a streaming library adds need the captions code too.
  video.textTracks?.addEventListener?.('addtrack', () => {
    void loadFeature(host, 'captions');
  });
}
