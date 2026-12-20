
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


/** Which text colour role reads best on a surface of given luminance. */
export function getAudioPlayerContrastRole(luminance: number): 'light' | 'dark' {
  return luminance > 0.4 ? 'dark' : 'light';
}


/** Handles audio player luminance. */
export function getAudioPlayerLuminance(r: number, g: number, b: number): number {
  const f = (c: number) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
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
    speed: 'Velocidad',
    seek: 'Buscar',
    download: 'Descargar',
    player: 'Reproductor de audio',
    untitled: 'Sin título',
    space: 'Espacio',
    scPlay: 'Reproducir o pausar',
    scMute: 'Silenciar',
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


export const audioPlayerShortcuts: [string, string][] = [
  [' ', 'scPlay'],
  ['k', 'scPlay'],
  ['ArrowLeft', 'scSeekBack'],
  ['ArrowRight', 'scSeekForward'],
  ['j', 'scSkipBack'],
  ['l', 'scSkipForward'],
  ['m', 'scMute'],
  ['ArrowUp', 'scVolumeUp'],
  ['ArrowDown', 'scVolumeDown'],
  ['Home', 'scStart'],
  ['End', 'scEnd'],
];


/** A filename safe for downloads, without bidi controls or separators. */
export function getAudioPlayerSafeFilename(name: string, ext = 'mp3'): string {
  const clean = name
    .replace(/[‎‏‪-‮⁦-⁩]/g, '')
    .replace(/[\\/:*?"<>|]+/g, '-')
    .trim()
    .slice(0, 120);
  return `${clean || 'audio'}.${ext}`;
}


/** Reads title, artist and album from an ID3v2 tag. */
export function getAudioPlayerParseId3(bytes: Uint8Array): Record<string, string> {
  const out: Record<string, string> = {};
  if (String.fromCharCode(...bytes.slice(0, 3)) !== 'ID3') return out;
  const size =
    ((bytes[6] ?? 0) << 21) |
    ((bytes[7] ?? 0) << 14) |
    ((bytes[8] ?? 0) << 7) |
    (bytes[9] ?? 0);
  const names: Record<string, string> = {
    TIT2: 'title',
    TPE1: 'artist',
    TALB: 'album',
  };
  let at = 10;
  const end = Math.min(bytes.length, 10 + size);
  while (at + 10 < end) {
    const id = String.fromCharCode(...bytes.slice(at, at + 4));
    const len =
      ((bytes[at + 4] ?? 0) << 24) |
      ((bytes[at + 5] ?? 0) << 16) |
      ((bytes[at + 6] ?? 0) << 8) |
      (bytes[at + 7] ?? 0);
    if (!len || !/^[A-Z0-9]{4}$/.test(id)) break;
    const name = names[id];
    if (name)
      out[name] = new TextDecoder()
        .decode(bytes.slice(at + 11, at + 10 + len))
        .replace(/\0/g, '');
    at += 10 + len;
  }
  return out;
}


/** Static markup that reserves the player space before it upgrades. */
export function renderAudioPlayerToString(
  props: Record<string, string | number | boolean> = {},
): string {
  const attrs = Object.entries(props)
    .map(([k, v]) =>
      v === true ? k : `${k}="${String(v).replace(/"/g, '&quot;')}"`,
    )
    .join(' ');
  return `<war-audio-player ${attrs}><template shadowrootmode="open"><div class="root" part="base" role="region" aria-label="${audioPlayerLabels.en!.player}"><div class="skeleton"></div></div></template></war-audio-player>`;
}

/** Keeps the original public name audioPlayerContrastRole as an alias of getAudioPlayerContrastRole. */
export { getAudioPlayerContrastRole as audioPlayerContrastRole };

/** Keeps the original public name audioPlayerLuminance as an alias of getAudioPlayerLuminance. */
export { getAudioPlayerLuminance as audioPlayerLuminance };

/** Keeps the original public name audioPlayerRenderToString as an alias of renderAudioPlayerToString. */
export { renderAudioPlayerToString as audioPlayerRenderToString };
