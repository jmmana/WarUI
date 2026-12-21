import type { CodeViewHost } from './code-view-host.js';
import type { Seg } from './code-view-types.js';
import { type TemplateResult, html, nothing } from 'lit';

/** Renders one token as its coloured span (diagnostic, bracket or plain), or the bare text. */
export function renderTokenSpan(
  host: CodeViewHost,
  s: Seg,
  shown: TemplateResult | string | (string | TemplateResult)[],
): TemplateResult | string | (string | TemplateResult)[] {
  const schema = s.mods?.find((m) => m === 'known' || m === 'unknown');
  if (s.diag)
    return html`<span
      class=${`t-${s.cat} d d-${s.diag.severity}`}
      part=${`token token-${s.cat} squiggle`}
      data-s=${s.start}
      title=${`${s.diag.message}${s.diag.code || s.diag.source ? ` (${[s.diag.code, s.diag.source].filter(Boolean).join(', ')})` : ''}`}
      >${shown}</span
    >`;
  else if (s.cat === 'text') return shown;
  else if (s.br)
    return html`<span
      class=${`t-${s.cat} br br-${s.br.depth % 4}${s.br.invalid ? ' br-invalid' : ''}`}
      part=${`token token-${s.cat} bracket`}
      data-s=${s.start}
      data-br=${s.br.id}
      ?data-br-active=${host._brActive === s.br.id}
      >${shown}</span
    >`;
  else
    return html`<span
      class=${`t-${s.cat}`}
      part=${`token token-${s.cat}`}
      data-s=${s.start}
      data-m=${schema ?? nothing}
      data-mods=${host.inspect && s.mods?.length ? s.mods.join(' ') : nothing}
      >${shown}</span
    >`;
}
