import { WarChatExtra } from './base.js';
import { css, nothing, html } from 'lit';
import type { StreamMetrics } from './core.js';

/**
 * Stream metrics line: time to first token, tokens and speed (CHAT-A03-F10).
 * @tag war-chat-metrics
 * @csspart value - The metrics text.
 */
export class WarChatMetrics extends WarChatExtra {
  static override styles = [WarChatExtra.styles, css`:host { color: var(--war-color-on-surface-muted); font-size: var(--war-font-size-sm, 0.875rem); }`];
  static override properties = { ...WarChatExtra.properties, metrics: { attribute: false } };
  declare metrics: StreamMetrics | undefined;

  protected override render() {
    const m = this.metrics;
    if (!m) return nothing;
    const n = new Intl.NumberFormat(this.tongue, { maximumFractionDigits: 1 });
    const parts = [
      m.timeToFirstTokenMs === null ? '' : `${n.format(m.timeToFirstTokenMs / 1000)} s`,
      this.f(this.t.metricsTokens, { count: m.tokens }),
      m.tokensPerSecond === null ? '' : `${n.format(m.tokensPerSecond)}/s`,
    ].filter(Boolean);
    return html`<span part="value">${parts.join(' · ')}</span>`;
  }
}
