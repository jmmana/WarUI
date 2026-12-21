import { html, nothing } from 'lit';
import { isDevMode } from '../../../base/dev-warn.js';

import type { SignaturePadHost as Host } from '../signature-pad-host.js';

/** Renders the diagnostics panel; shows nothing outside development mode. */
export function render(host: Host) {
  if (!isDevMode()) return nothing;
  const info = host.diagnostics();
  return html`<details part="diagnostics" open>
    <summary>${host.text('signatureDiagnostics')}</summary>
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
      @click=${() => host.applySeed(info.seed)}
    >
      ${host.text('signatureReplaySeed')}
    </button>
  </details>`;
}
