
import { type WarAudioPlayerCue } from './audio-player-model-part-1.js';


/** Gets audio player export. */
export function getAudioPlayerExport(
  cues: readonly WarAudioPlayerCue[],
  format: 'txt' | 'vtt' | 'srt' | 'json',
): string {
  const t = (s: number, sep: string) => {
    const ms = Math.round(s * 1000);
    const p = (n: number, w = 2) => String(n).padStart(w, '0');
    return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)}${sep}${p(ms % 1000, 3)}`;
  };
  if (format === 'json') return JSON.stringify(cues);
  if (format === 'txt') return cues.map((c) => c.text).join('\n');
  const head = format === 'vtt' ? 'WEBVTT\n\n' : '';
  const sep = format === 'vtt' ? '.' : ',';
  return (
    head +
    cues
      .map(
        (c, i) =>
          `${i + 1}\n${t(c.start, sep)} --> ${t(c.end, sep)}\n${c.text}`,
      )
      .join('\n\n')
  );
}


/** Link to a time inside the current page. */
export function getAudioPlayerShareUrl(
  href: string,
  param: string,
  time: number,
): string {
  const url = new URL(href);
  url.searchParams.set(param, String(Math.floor(time)));
  return url.toString();
}


/** Time of the next unfired cue point at or before a time. */
export function getAudioPlayerDueCues(
  cuePoints: readonly number[],
  fired: ReadonlySet<number>,
  from: number,
  to: number,
): number[] {
  return cuePoints.filter((c) => !fired.has(c) && c > from - 0.0001 && c <= to);
}


export const audioPlayerRtlLanguages = ['ar', 'he', 'fa', 'ur'];


/** Tells whether audio player is rtl. */
export function isAudioPlayerIsRtl(locale: string): boolean {
  return audioPlayerRtlLanguages.includes(locale.toLowerCase().split('-')[0] ?? '');
}


export const audioPlayerEqPresets: Record<string, number[]> = {
  flat: [0, 0, 0, 0, 0],
  'voice-boost': [-2, 0, 4, 3, -1],
  'bass-boost': [6, 4, 0, 0, 0],
  podcast: [-3, 1, 4, 2, -2],
};


export const audioPlayerLabels: Record<string, Record<string, string>> = {
  en: {
    play: 'Play',
    pause: 'Pause',
    stop: 'Stop',
    back: 'Skip back',
    forward: 'Skip forward',
    mute: 'Mute',
    unmute: 'Unmute',
    volume: 'Volume',
    speed: 'Speed',
    seek: 'Seek',
    download: 'Download',
    loading: 'Loading',
    next: 'Next track',
    previous: 'Previous track',
    chapters: 'Chapters',
    transcript: 'Transcript',
    shortcuts: 'Keyboard shortcuts',
    retry: 'Retry',
    player: 'Audio player',
    tapToUnmute: 'Tap to unmute',
    expand: 'Expand',
    of: 'of',
    mediaError: 'Media error',
    ad: 'Audio description',
    untitled: 'Untitled',
    space: 'Space',
    cmd: 'Cmd',
    ctrl: 'Ctrl',
    scPlay: 'Play or pause',
    scSeekBack: 'Seek back',
    scSeekForward: 'Seek forward',
    scSkipBack: 'Skip back',
    scSkipForward: 'Skip forward',
    scMute: 'Mute',
    scVolumeUp: 'Volume up',
    scVolumeDown: 'Volume down',
    scStart: 'Go to start',
    scEnd: 'Go to end',
  },
  es: {
    play: 'Reproducir',
    pause: 'Pausar',
    stop: 'Detener',
    back: 'Retroceder',
    forward: 'Avanzar',
    mute: 'Silenciar',
    unmute: 'Activar sonido',
    volume: 'Volumen',
    seek: 'Buscar',
    player: 'Reproductor de audio',
    untitled: 'Sin título',
    retry: 'Reintentar',
    tapToUnmute: 'Toca para activar el sonido',
    expand: 'Expandir',
    of: 'de',
    mediaError: 'Error multimedia',
  },
  fr: {
    play: 'Lire',
    pause: 'Mettre en pause',
    stop: 'Arrêter',
    volume: 'Volume',
    player: 'Lecteur audio',
  },
  ar: {
    play: 'تشغيل',
    pause: 'إيقاف مؤقت',
    stop: 'إيقاف',
    volume: 'مستوى الصوت',
    player: 'مشغل الصوت',
    untitled: 'بدون عنوان',
    space: 'مسافة',
    scPlay: 'تشغيل أو إيقاف مؤقت',
  },
  ja: { play: '再生', pause: '一時停止', stop: '停止', volume: '音量', player: 'オーディオプレーヤー' },
};


/** A filename safe for downloads, without bidi controls or separators. */
export function getAudioPlayerSafeFilename(name: string, ext = 'mp3'): string {
  const clean = name
    .replace(/[‎‏‪-‮⁦-⁩]/g, '')
    .replace(/[\\/:*?"<>|]+/g, '-')
    .trim()
    .slice(0, 120);
  return `${clean || 'audio'}.${ext}`;
}


export {
  getAudioPlayerContrastRole,
  getAudioPlayerContrastRole as audioPlayerContrastRole,
  getAudioPlayerLuminance,
  getAudioPlayerLuminance as audioPlayerLuminance,
  renderAudioPlayerToString,
  renderAudioPlayerToString as audioPlayerRenderToString,
} from './audio-player-static-markup.js';
export { getAudioPlayerParseId3 } from './audio-player-file-data.js';
export { audioPlayerShortcuts } from './audio-player-shortcuts.js';
