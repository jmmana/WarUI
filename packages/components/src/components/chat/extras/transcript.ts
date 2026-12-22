import { html, css, nothing } from 'lit';
import { defineWarElement } from '../../../base/registration.js';
import { WarChatExtra } from './base.js';
import type { ChatMessage, ChatPart } from '../chat-core.js';

/** Finished-conversation view: pending and streaming messages are shown as stopped (CHAT-A10-F08). */
export function transcriptMessages(messages: readonly ChatMessage[]): ChatMessage[] {
  return messages.map((m) => (m.status === 'pending' || m.status === 'streaming' ? { ...m, status: 'stopped' } : m));
}

const fenced = /```([\w+-]*)\n([\s\S]*?)(?:```|$)/g;

function textBlocks(text: string) {
  const out: ReturnType<typeof html>[] = [];
  let last = 0;
  for (const m of text.matchAll(fenced)) {
    if (m.index > last) out.push(html`<p part="text">${text.slice(last, m.index).trim()}</p>`);
    out.push(html`<pre part="code" data-language=${m[1] ?? ''}><code>${m[2]}</code></pre>`);
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(html`<p part="text">${text.slice(last).trim()}</p>`);
  return out;
}

/**
 * Read-only, print-friendly presentation of a finished conversation: no composer, no actions,
 * no animation, optional role labels in place of avatars.
 * @tag war-chat-readonly-transcript
 * @attr role-labels - Shows "You" / "Assistant" labels.
 * @attr expand-reasoning - Opens reasoning parts (always expanded when printing).
 * @csspart message - One message.
 * @csspart label - The role label.
 * @csspart code - A code block.
 */
export class WarChatReadonlyTranscript extends WarChatExtra {
  static override styles = [
    WarChatExtra.styles,
    css`
      :host { display: block; }
      * { animation: none !important; transition: none !important; }
      article { margin-block: var(--war-space-md, 1rem); }
      h3 { margin: 0; font-size: 0.875rem; color: var(--war-color-text-muted, inherit); }
      p { margin: 0.25em 0; white-space: pre-wrap; overflow-wrap: anywhere; }
      pre { overflow: auto; padding: var(--war-space-sm, 0.5rem); border: 1px solid var(--war-color-border); }
      [data-status='stopped'] > footer { font-size: 0.75rem; color: var(--war-color-text-muted, inherit); }
      @media print {
        :host, article, pre { overflow: visible !important; max-block-size: none !important; }
        pre { white-space: pre-wrap; overflow-wrap: anywhere; }
        details > :not(summary) { display: block; }
        article { break-inside: avoid-page; }
      }
    `,
  ];
  static override properties = {
    ...WarChatExtra.properties,
    messages: { attribute: false },
    roleLabels: { type: Boolean, attribute: 'role-labels', reflect: true },
    expandReasoning: { type: Boolean, attribute: 'expand-reasoning', reflect: true },
  };
  declare messages: ChatMessage[];
  declare roleLabels: boolean;
  declare expandReasoning: boolean;

  constructor() {
    super();
    this.messages = [];
    this.roleLabels = false;
    this.expandReasoning = false;
  }

  private renderPart(p: ChatPart) {
    switch (p.type) {
      case 'text':
        return textBlocks(p.text);
      case 'reasoning':
        return html`<details part="reasoning" ?open=${this.expandReasoning}><summary>${this.t.reasoning}</summary><p>${p.text}</p></details>`;
      case 'tool':
        return html`<p part="tool">${p.name} (${p.state})</p>`;
      case 'source':
        return html`<p part="source">${p.title ?? p.url}</p>`;
      case 'file':
        return html`<p part="file">${p.name}</p>`;
      case 'step':
        return html`<p part="step">${p.label} (${p.status})</p>`;
      default:
        return nothing;
    }
  }

  protected override render() {
    const names = { user: this.t.you, assistant: this.t.assistant, system: this.t.system };
    return html`<section role="log" aria-label=${this.t.transcript}>${transcriptMessages(this.messages).map(
      (m) => html`<article part="message" data-role=${m.role} data-status=${m.status}>
        ${this.roleLabels ? html`<h3 part="label">${m.author?.name ?? names[m.role]}</h3>` : nothing}
        ${m.parts.map((p) => this.renderPart(p))}
        ${m.status === 'stopped' ? html`<footer>${this.t.stopped}</footer>` : nothing}
      </article>`,
    )}</section>`;
  }
}

defineWarElement('chat-readonly-transcript', WarChatReadonlyTranscript);
