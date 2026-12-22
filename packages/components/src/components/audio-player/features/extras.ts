/** Controls and marks that are off by default: speed, download, sleep, equalizer and more. */
import { css, html, nothing, type TemplateResult } from 'lit';
import { audioPlayerEqPresets } from '../audio-player-model.js';
import type { AudioPlayerHost } from '../audio-player-host.js';
import { setAudioPlayerLabelDefaults } from '../audio-player-feature-labels.js';

setAudioPlayerLabelDefaults(
  {
    sleepTimer: 'Sleep timer',
    equalizer: 'Equalizer',
    outputDevice: 'Output device',
    defaultDevice: 'Default',
    close: 'Close',
    live: 'LIVE',
  },
  {
    sleepTimer: 'Temporizador de apagado',
    equalizer: 'Ecualizador',
    outputDevice: 'Dispositivo de salida',
    defaultDevice: 'Predeterminado',
    close: 'Cerrar',
    live: 'EN VIVO',
    speed: 'Velocidad',
    download: 'Descargar',
    back: 'Retroceder',
    forward: 'Avanzar',
    loading: 'Cargando',
    ad: 'Audiodescripción',
    'eq-flat': 'Plano',
    'eq-voice-boost': 'Realce de voz',
    'eq-bass-boost': 'Realce de graves',
    'eq-podcast': 'Pódcast',
    'eq-custom': 'Personalizado',
  },
);

export const styles = css`
  .spinner {
    position: absolute;
    inset-inline-end: 0;
    inset-block-start: 0;
    inline-size: 1rem;
    block-size: 1rem;
    border: 2px solid var(--war-audio-border-color);
    border-block-start-color: var(--war-audio-accent);
    border-radius: 50%;
    animation: spin 1s linear infinite;
  }
  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .spinner {
      animation: none;
    }
  }
  .pin {
    position: absolute;
    inline-size: 0.75rem;
    block-size: 0.75rem;
    border-radius: 50%;
    border: 0;
    background: var(--war-audio-accent);
  }
  @container (max-width: 360px) {
    .speed,
    .head .badge {
      display: none;
    }
  }
`;

/** Renders the annotation pins and the clip range on the timeline. */
function renderMarks(host: AudioPlayerHost): TemplateResult {
  return html`${host.annotations.map((a) => html`<button type="button" class="pin" part="annotation" data-id=${a.id} aria-label=${a.label} @click=${() => (host.seek(a.time), host.send('annotation-select', a))}></button>`)}
${host.clipMode ? html`<span class="clip" part="clip" data-start=${host.clipStart} data-end=${host.clipEnd}></span>` : nothing}`;
}

/** Renders the playback speed selector. */
function renderSpeed(host: AudioPlayerHost) {
  return host.showSpeed
    ? html`<select
class="speed"
part="speed"
aria-label=${host.lbl('speed')}
@change=${(e: Event) => host.setPlaybackRate(Number((e.target as HTMLSelectElement).value))}
>
${host.playbackRates.map((r) => html`<option value=${r} ?selected=${r === host.playbackRate}>${host.nf(r)}x</option>`)}
</select>`
    : nothing;
}

/** Returns the shown name of an equalizer preset; unknown presets keep their id. */
function getPresetName(host: AudioPlayerHost, preset: string): string {
  const key = `eq-${preset}`;
  const text = host.lbl(key);
  return text === key ? preset : text;
}

/** Renders the equalizer preset selector. */
function renderEqualizer(host: AudioPlayerHost) {
  return host.showEq
    ? html`<select
class="eq"
part="eq"
aria-label=${host.lbl('equalizer')}
@change=${(e: Event) => (host.eqPreset = (e.target as HTMLSelectElement).value)}
>
${[...Object.keys(audioPlayerEqPresets), 'custom'].map((p) => html`<option value=${p} ?selected=${p === host.eqPreset}>${getPresetName(host, p)}</option>`)}
</select>`
    : nothing;
}

/** Renders the output device selector. */
function renderOutputDevice(host: AudioPlayerHost) {
  return host.showOutputDeviceSelector
    ? html`<select
class="sink"
part="sink"
aria-label=${host.lbl('outputDevice')}
@change=${(e: Event) => void host.setSinkId((e.target as HTMLSelectElement).value)}
>
<option value="">${host.lbl('defaultDevice')}</option>
</select>`
    : nothing;
}

/** Renders the download, sleep timer, equalizer and output device controls. */
function renderTools(host: AudioPlayerHost): TemplateResult {
  return html`${host.showDownloadButton ? host.btn('download-button', host.lbl('download'), () => host.download(), 'DL') : nothing}
${host.showSleepTimer ? html`<button type="button" class="btn sleep" part="sleep-button" aria-label=${host.lbl('sleepTimer')} @click=${() => host.setSleepTimer(host.sleepRemaining ? null : 15)}>${host.sleepRemaining > 0 ? host.tf(host.sleepRemaining) : 'Zz'}</button>` : nothing}
${renderEqualizer(host)}
${renderOutputDevice(host)}`;
}

/** Renders the publication date next to the artist. */
function renderDate(host: AudioPlayerHost) {
  if (!host.publishedAt) return nothing;
  const date = new Intl.DateTimeFormat(host.locale || host.language, {
    dateStyle: 'medium',
    ...(host.calendar ? { calendar: host.calendar } : {}),
    ...(host.timeZone ? { timeZone: host.timeZone } : {}),
    ...(host.dateFormat ?? {}),
  }).format(new Date(host.publishedAt));
  return html` <time>${date}</time>`;
}

/** Renders the live marker, or how far behind the live edge playback is. */
function renderLive(host: AudioPlayerHost) {
  return html`<span class="time" part="time"
>${host.atLiveEdge ? host.lbl('live') : `-${host.tf(host.behindLive)}`}</span
>`;
}

/** Renders a skip button, back or forward. */
function renderSkip(host: AudioPlayerHost, part: 'skip-back' | 'skip-forward') {
  if (!host.showSkipButtons) return nothing;
  const back = part === 'skip-back';
  const seconds = host.nf(back ? host.skipBackwardSeconds : host.skipForwardSeconds);
  return host.btn(
    `${part}-button`,
    `${host.lbl(back ? 'back' : 'forward')} ${seconds}`,
    () => (back ? host.skipBackward() : host.skipForward()),
    html`<slot name=${`${part}-icon`}>${back ? '-' : '+'}${seconds}</slot>`,
  );
}

/** Renders one of the optional parts. */
export function render(
  host: AudioPlayerHost,
  part: 'marks' | 'speed' | 'tools' | 'ad' | 'dismiss' | 'date' | 'live' | 'badge' | 'skip-back' | 'skip-forward' | 'spinner',
) {
  switch (part) {
    case 'spinner':
      return host.buffering
        ? html`<span class="spinner" part="spinner" role="status" aria-label=${host.lbl('loading')}></span>`
        : nothing;
    case 'skip-back':
    case 'skip-forward':
      return renderSkip(host, part);
    case 'marks':
      return renderMarks(host);
    case 'speed':
      return renderSpeed(host);
    case 'tools':
      return renderTools(host);
    case 'ad':
      return host.audioDescriptionSrc
        ? host.btn('ad-button', host.lbl('ad'), () => host.toggleAudioDescription(), 'AD', host.audioDescriptionActive)
        : nothing;
    case 'dismiss':
      return host.dismissible
        ? host.btn('dismiss-button', host.lbl('close'), () => host.send('dismiss', {}), 'x')
        : nothing;
    case 'date':
      return renderDate(host);
    case 'live':
      return renderLive(host);
    case 'badge':
      return host.badge
        ? html`<span class="badge" part="badge">${host.badge}</span>`
        : nothing;
  }
}
