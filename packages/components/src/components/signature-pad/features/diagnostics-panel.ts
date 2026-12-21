/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-assignment */
import { html, nothing } from 'lit';
import { isDevMode } from '../../../base/dev-warn.js';

type Host = Record<string, any>;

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
