/**
 * AudioPlayer overlay panels: chapter menu, keyboard shortcuts help dialog,
 * and developer diagnostics inspector.
 * Roadmap IDs: AUDI-A03-F02, AUDI-A05-F09, AUDI-A06-F12, AUDI-A07-F11, AUDI-A09-F11, AUDI-A11-F12.
 */
import { html, nothing, type TemplateResult } from 'lit';
import { audioPlayerShortcuts } from '../audio-player-model.js';
import type { WarAudioPlayer } from '../war-audio-player.js';
import type { AudioPlayerInternals } from './internals.js';

export function render(host: WarAudioPlayer): TemplateResult {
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
  ${
    host.showShortcutsHelp
      ? html`<div
          class="help"
          part="help"
          role="dialog"
          aria-label=${self.getLbl('shortcuts')}
        >
          <dl>
            ${audioPlayerShortcuts.map(
              ([k, v]) =>
                html`<dt>${k === ' ' ? self.getLbl('space') : k}</dt>
                  <dd>${self.getLbl(v)}</dd>`,
            )}
          </dl>
          <span class="mod"
            >${self.getLbl(
              /Mac/i.test(navigator.platform ?? '') ? 'cmd' : 'ctrl',
            )}</span
          >
        </div>`
      : nothing
  }
  ${
    host.devInspector
      ? html`<ul class="inspector" part="inspector">
          ${self.getInspect().map((m) => html`<li>${m}</li>`)}
        </ul>`
      : nothing
  }`;
}
