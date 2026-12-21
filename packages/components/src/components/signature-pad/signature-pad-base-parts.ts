import { nothing, svg, html } from 'lit';
import type { WarSignaturePadStroke, WarSignaturePadTool } from './signature-model.js';
import { defaultStylusButtons, type WarSignaturePadStylusAction } from './signature-extras.js';
import { getActionKey } from './signature-pad-values.js';
import { isDevMode } from '../../base/dev-warn.js';
import { getSignaturePadHost } from './signature-pad-host.js';
import { SignaturePadBaseForm } from './signature-pad-base-form.js';

/** Ruling, strokes, tool button, hint, assisted and diagnostics templates of the signature pad. */
export abstract class SignaturePadBaseParts extends SignaturePadBaseForm {
  /** Renders the ruling lines behind the strokes. @exception default-path */
  private ruled() {
    const host = getSignaturePadHost(this);
    if (!host.ruling) return nothing;
    const lines = [];
    for (let y = 25; y < host.padHeight; y += 25)
      lines.push(svg`<line x1="0" y1=${y} x2=${host.padWidth} y2=${y} />`);
    if (host.ruling === 'grid')
      for (let x = 25; x < host.padWidth; x += 25)
        lines.push(svg`<line x1=${x} y1="0" x2=${x} y2=${host.padHeight} />`);
    return svg`<g part="ruling" stroke="currentColor" opacity="0.15">${lines}</g>`;
  }


  /** Returns the strokes to show, limited while a replay runs. @exception default-path */
  private visibleStrokes(): WarSignaturePadStroke[] {
    const host = getSignaturePadHost(this);
    const all = host.current ? [...host.strokes, host.current] : host.strokes;
    if (host.replaying === null) return all;
    let left = host.replaying;
    return all
      .map((s) => {
        const points = s.points.slice(0, Math.max(left, 0));
        left -= s.points.length;
        return { ...s, points };
      })
      .filter((s) => s.points.length);
  }


  /** Renders one toolbar button for a drawing tool. @exception default-path */
  private toolButton(name: string) {
    const host = getSignaturePadHost(this);
    const label = (key: string) => this.text(`signature${key}`);
    const kinds = ['pen', 'eraser', 'line', 'rect', 'ellipse', 'arrow', 'text'];
    const title = name.charAt(0).toUpperCase() + name.slice(1);
    if (kinds.includes(name))
      return html`<button
        type="button"
        aria-pressed=${host.tool === name}
        @click=${() => (host.tool = name as WarSignaturePadTool)}
      >
        ${label(title)}
      </button>`;
    const actions: Record<string, [string, () => void]> = {
      undo: ['Undo', () => this.undo()],
      redo: ['Redo', () => this.redo()],
      clear: [
        host.confirming ? 'ConfirmClear' : 'Clear',
        () => host.requestClear(),
      ],
    };
    const action = actions[name];
    return action
      ? html`<button type="button" data-action=${name} @click=${action[1]}>
          ${label(action[0])}
        </button>`
      : nothing;
  }


  /** Renders the hint about stylus support. @exception default-path */
  private renderStylusHint() {
    const host = getSignaturePadHost(this);
    if (!host.stylusHint || host.readonly) return nothing;
    if (host.noStylusButtons)
      return html`<p part="stylus-hint" role="note">
        ${this.text('signatureStylusOff')}
      </p>`;
    const map = { ...defaultStylusButtons, ...host.stylusButtons };
    const name = (action: WarSignaturePadStylusAction) =>
      this.text(getActionKey(action));
    return html`<p part="stylus-hint" role="note">
      ${this.text('signatureStylusHint', {
        barrel: name(map.barrel),
        eraser: name(map.eraser),
        double: name(map.double),
      })}
    </p>`;
  }


  /** Renders the note shown when the signature is assisted. @exception default-path */
  private renderAssisted() {
    const host = getSignaturePadHost(this);
    if (!host.assisted) return nothing;
    const note = host.assistedNote;
    return html`<div part="assisted">
      <p part="statement" role="note">
        ${this.text('signatureAssistedStatement')}
      </p>
      <div class="toolbar">
        <button
          type="button"
          data-action="type"
          ?disabled=${host.locked}
          @click=${() => (host.mode = 'type')}
        >
          ${this.text('signatureTyped')}
        </button>
        ${
          this.canListen
            ? html`<button
                type="button"
                data-action="speak"
                ?disabled=${host.locked}
                @click=${() => void this.listen().catch(() => undefined)}
              >
                ${this.text('signatureSpeak')}
              </button>`
            : nothing
        }
      </div>
      ${
        note
          ? html`<p part="audit" role="status">
              ${this.text('signatureAuditNote', {
                method: this.text(
                  `signatureMethod${note.method === 'voice' ? 'Voice' : 'Typed'}`,
                ),
                time: note.at,
              })}
            </p>`
          : nothing
      }
    </div>`;
  }


  /** Renders the diagnostics panel in development mode only. @exception default-path */
  private renderDiagnostics() {
    const host = getSignaturePadHost(this);
    // Off by default, and off in production, where development mode is off.
    if (!host.diagnosticsPanel || !isDevMode()) return nothing;
    const info = this.diagnostics();
    return html`<details part="diagnostics" open>
      <summary>${this.text('signatureDiagnostics')}</summary>
      <dl>
        <dt>renders</dt>
        <dd>${info.renders}</dd>
        <dt>last render</dt>
        <dd>${info.lastRenderMs} ms</dd>
        <dt>strokes</dt>
        <dd>${info.strokes}</dd>
        <dt>points</dt>
        <dd>${info.points}</dd>
        <dt>warnings</dt>
        <dd>${info.warnings.join(', ') || '–'}</dd>
      </dl>
      <button
        type="button"
        data-action="replay-seed"
        @click=${() => this.applySeed(info.seed)}
      >
        ${this.text('signatureReplaySeed')}
      </button>
    </details>`;
  }

  /** Renders the onboarding hint until it is dismissed. @exception default-path */
  private renderHint() {
    const host = getSignaturePadHost(this);
    return host.onboarding && !host.hintDismissed
          ? html`<p part="hint" role="note">
              <slot name="hint">${this.text('signatureHint')}</slot>
              <button
                type="button"
                @click=${() => {
                  host.hintDismissed = true;
                  this.store(true, ':hint');
                }}
              >
                ${this.text('signatureGotIt')}
              </button>
            </p>`
          : nothing;
  }

  /** Renders the consent checkbox when consent is required. @exception default-path */
  private renderConsent() {
    const host = getSignaturePadHost(this);
    return host.consent
          ? html`<label part="consent"
              ><input
                type="checkbox"
                .checked=${host.consented}
                ?disabled=${host.readonly || this.effectivelyDisabled}
                @change=${(e: Event) => (host.consented = (e.target as HTMLInputElement).checked)}
              />
              ${host.consent}</label
            >`
          : nothing;
  }

  /** Renders the review toolbar before the signature is accepted. @exception default-path */
  private renderReview() {
    const host = getSignaturePadHost(this);
    return host.review && !this.isEmpty() && !host.accepted
          ? html`<div class="toolbar" part="review">
              <button
                type="button"
                data-action="accept"
                @click=${() => this.accept()}
              >
                ${this.text('signatureAccept')}
              </button>
              <button type="button" @click=${() => this.clear()}>
                ${this.text('signatureRedoSign')}
              </button>
            </div>`
          : nothing;
  }

  /** Renders who signed and when for a read-only signature. @exception default-path */
  private renderSigned() {
    const host = getSignaturePadHost(this);
    return host.readonly && host.signer && host.signedAt
          ? html`<p part="signed">
              ${this.text('signatureSigned', { name: host.signer, date: this.format(new Date(host.signedAt)) })}
            </p>`
          : nothing;
  }
}
