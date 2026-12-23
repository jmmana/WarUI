/**
 * AudioPlayer overlay panels: chapter menu, keyboard shortcuts help dialog,
 * and developer diagnostics inspector.
 * Roadmap IDs: AUDI-A03-F02, AUDI-A05-F09, AUDI-A06-F12, AUDI-A07-F11, AUDI-A09-F11, AUDI-A11-F12.
 */
import { css, html, nothing } from 'lit';
import type { AudioPlayerHost } from '../audio-player-host.js';
import { audioPlayerShortcuts } from '../audio-player-shortcuts.js';
import type { WarAudioPlayer } from '../war-audio-player.js';
import type { AudioPlayerInternals } from './internals.js';
import { setAudioPlayerLabelDefaults } from '../audio-player-feature-labels.js';

setAudioPlayerLabelDefaults(
  {},
  {
    chapters: 'Capítulos',
    shortcuts: 'Atajos de teclado',
    space: 'Espacio',
    scPlay: 'Reproducir o pausar',
    scMute: 'Silenciar',
    scSeekBack: 'Buscar hacia atrás',
    scSeekForward: 'Buscar hacia delante',
    scSkipBack: 'Retroceder',
    scSkipForward: 'Avanzar',
    scVolumeUp: 'Subir volumen',
    scVolumeDown: 'Bajar volumen',
    scStart: 'Ir al inicio',
    scEnd: 'Ir al final',
  },
);

export const styles = css`
  .tick {
    position: absolute;
    inset-block: -2px;
    inline-size: 2px;
    background: var(--war-audio-fg);
  }
`;

/** Renders the keyboard shortcuts help dialog. */
function renderHelp(host: WarAudioPlayer, self: AudioPlayerInternals) {
  return host.showShortcutsHelp
      ? html`<div
class="help"
part="help"
role="dialog"
aria-label=${self.lbl('shortcuts')}
>
<dl>
${audioPlayerShortcuts.map(
              ([k, v]) =>
                html`<dt>${k === ' ' ? self.lbl('space') : k}</dt>
<dd>${self.lbl(v)}</dd>`,
            )}
</dl>
<span class="mod"
>${self.lbl(
              /Mac/i.test(navigator.platform ?? '') ? 'cmd' : 'ctrl',
            )}</span
>
</div>`
      : nothing;
}

/** Renders the chapter ticks on the timeline. */
function renderTicks(host: WarAudioPlayer) {
  return host.showChapterTicks
    ? host.chapters.map((c) => html`<span class="tick" part="chapter-tick" data-time=${c.startTime} title=${c.title}></span>`)
    : nothing;
}

/** Renders the button that opens the chapter menu. */
function renderChapterButton(host: WarAudioPlayer) {
  const self = host as unknown as AudioPlayerHost;
  return host.chapters.length && host.showChapterList
    ? self.btn('chapters-button', self.lbl('chapters'), () => ((self.menu = self.menu === 'chapters' ? '' : 'chapters'), self.requestUpdate()), 'Ch', self.menu === 'chapters', 'opener')
    : nothing;
}

/** Renders the chapter list, shortcuts help and inspector panels. */
export function render(host: WarAudioPlayer, part?: 'ticks' | 'button'): unknown {
  if (part) return part === 'ticks' ? renderTicks(host) : renderChapterButton(host);
  const self = host as unknown as AudioPlayerInternals;
  return html`${
    self.menu === 'chapters'
      ? html`<ul class="menu" part="chapter-list" role="menu">
${host.chapters.map(
            (c, i) =>
              html`<li role="none">
<button
type="button"
role="menuitem"
?aria-current=${i === self.chapterIndex}
@click=${() => (host.goToChapter(i), (self.menu = ''))}
>
${c.title}
</button>
</li>`,
          )}
</ul>`
      : nothing
  }
${renderHelp(host, self)}
${
    host.devInspector
      ? html`<ul class="inspector" part="inspector">
${self.inspect().map((m) => html`<li>${m}</li>`)}
</ul>`
      : nothing
  }`;
}
