/**
 * AudioPlayer overlay panels: chapter menu, keyboard shortcuts help dialog,
 * and developer diagnostics inspector.
 * Roadmap IDs: AUDI-A03-F02, AUDI-A05-F09, AUDI-A06-F12, AUDI-A07-F11, AUDI-A09-F11, AUDI-A11-F12.
 */
import { html, nothing, type TemplateResult } from 'lit';
import { audioPlayerShortcuts } from '../audio-player-model.js';
import type { WarAudioPlayer } from '../war-audio-player.js';
import type { AudioPlayerInternals } from './internals.js';

/** Renders the chapter menu. */
function renderChapterMenu(host: WarAudioPlayer, self: AudioPlayerInternals) {
  return self.menu === 'chapters'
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
    : nothing;
}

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

export function render(host: WarAudioPlayer): TemplateResult {
  const self = host as unknown as AudioPlayerInternals;
  return html`${renderChapterMenu(host, self)}
  ${renderHelp(host, self)}
  ${
    host.devInspector
      ? html`<ul class="inspector" part="inspector">
          ${self.inspect().map((m) => html`<li>${m}</li>`)}
        </ul>`
      : nothing
  }`;
}
