import { audioPlayerLabels, getAudioPlayerClamp } from './audio-player-model.js';

export interface AudioControllerOptions {
  media: HTMLMediaElement;
  onChange?: (state: AudioControllerState) => void;
}
export interface AudioControllerState {
  playing: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  muted: boolean;
}

/** Returns a button label in the language of the media element or its page. */
function getControlLabel(media: HTMLMediaElement, key: string): string {
  const lang = media.lang || media.ownerDocument?.documentElement.lang || 'en';
  const code = lang.toLowerCase().split('-')[0]!;
  return audioPlayerLabels[code]?.[key] ?? audioPlayerLabels.en![key]!;
}

/** A headless engine: state and ARIA props for your own markup. */
export function createAudioController(options: AudioControllerOptions) {
  const m = options.media;
  const state = (): AudioControllerState => ({
    playing: !m.paused,
    currentTime: m.currentTime || 0,
    duration: Number.isFinite(m.duration) ? m.duration : 0,
    volume: m.volume,
    muted: m.muted,
  });
  const notify = () => options.onChange?.(state());
  for (const type of ['play', 'pause', 'timeupdate', 'durationchange', 'volumechange'])
    m.addEventListener(type, notify);
  return {
    getState: state,
    play: () => m.play(),
    pause: () => m.pause(),
    toggle: () => (m.paused ? m.play() : (m.pause(), Promise.resolve())),
    seek: (t: number) => {
      m.currentTime = getAudioPlayerClamp(t, 0, Number.isFinite(m.duration) ? m.duration : t);
    },
    getPlayButtonProps: () => ({
      type: 'button' as const,
      'aria-label': getControlLabel(m, m.paused ? 'play' : 'pause'),
      'aria-pressed': !m.paused,
      onClick: () => (m.paused ? void m.play() : m.pause()),
    }),
    getScrubberProps: () => {
      const s = state();
      return {
        role: 'slider' as const,
        tabIndex: 0,
        'aria-valuemin': 0,
        'aria-valuemax': Math.floor(s.duration),
        'aria-valuenow': Math.floor(s.currentTime),
      };
    },
    getMuteButtonProps: () => ({
      type: 'button' as const,
      'aria-label': getControlLabel(m, m.muted ? 'unmute' : 'mute'),
      'aria-pressed': m.muted,
      onClick: () => {
        m.muted = !m.muted;
      },
    }),
    destroy: () => {
      for (const type of ['play', 'pause', 'timeupdate', 'durationchange', 'volumechange'])
        m.removeEventListener(type, notify);
    },
  };
}
