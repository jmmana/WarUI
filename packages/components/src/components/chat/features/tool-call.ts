import { type WarChatItem, type ChatPart, formatJson } from '../chat-core.js';
import { formatChat, type WarChatMessages } from '../chat-messages.js';
import { type TemplateResult, nothing, html } from 'lit';
import { runRenderer } from '../chat-renderers.js';
import type { WarChatMessageHost } from '../war-chat-message-internals.js';
import { getMessageStrings } from '../message-text-render.js';
import { renderRendererError } from '../message-parts-render.js';

/** Renders a tool call part. */
export function render(
  element: WarChatMessageHost,
  m: WarChatItem,
  part: Extract<ChatPart, { type: 'tool' }>,
  index: number,
) {
  const t = getMessageStrings(element);
  const label = element.toolLabels[part.name]?.label ?? part.name;
  const state = {
    pending: [t.toolPending, '○'],
    running: [t.toolRunning, '▶'],
    done: [t.toolDone, '✓'],
    error: [t.toolError, '✕'],
    'approval-requested': [formatChat(t.approvalNeeded, { tool: label }), '?'],
    denied: [t.denied, '⊘'],
  }[part.state];
  const pendingApproval =
    part.state === 'approval-requested' && part.approved === undefined;
  const decide = createToolDecision(element, part);
  const block = createToolBlock(index, element, t);
  return html`<div part="tool" data-state=${part.state}>
    <div part="tool-header">
      <span aria-hidden="true">${state[1]}</span>
      <strong>${label}</strong>
      <span part="tool-state">${state[0]}</span>
    </div>
    ${
      pendingApproval && part.input !== undefined
        ? html`<pre part="tool-args">${formatJson(part.input).text}</pre>`
        : block('input', part.input)
    }
    ${
      runRenderer(
        element.toolRenderers,
        part.name,
        { message: m, part, index, streaming: m.status === 'streaming' },
        (key: string, error: unknown) =>
          renderRendererError(element, key, error),
      ) ?? block('output', part.output)
    }
    ${renderToolApproval(pendingApproval, t, decide, part)}
  </div>`;
}

/** Renders the approval prompt or its outcome for a tool call. */
function renderToolApproval(
  pendingApproval: boolean,
  t: WarChatMessages,
  decide: (approve: boolean, event: Event) => void,
  part: {
    type: 'tool';
    id?: string;
    name: string;
    input?: unknown;
    output?: unknown;
    state:
      | 'pending'
      | 'running'
      | 'done'
      | 'error'
      | 'approval-requested'
      | 'denied';
    approved?: boolean;
  },
): TemplateResult | typeof nothing {
  return pendingApproval
    ? html`<div part="approval">
        <label><input type="checkbox" part="remember" /> ${t.remember}</label>
        <button
          type="button"
          part="approve"
          @click=${(e: Event) => decide(true, e)}
        >
          ${t.approve}
        </button>
        <button
          type="button"
          part="deny"
          @click=${(e: Event) => decide(false, e)}
        >
          ${t.deny}
        </button>
      </div>`
    : part.state === 'approval-requested'
      ? html`<div part="approval-outcome">
          ${part.approved ? t.approved : t.denied}
        </div>`
      : nothing;
}

/** Creates the approve or deny handler of a tool call. */
function createToolDecision(
  element: WarChatMessageHost,
  part: {
    type: 'tool';
    id?: string;
    name: string;
    input?: unknown;
    output?: unknown;
    state:
      | 'pending'
      | 'running'
      | 'done'
      | 'error'
      | 'approval-requested'
      | 'denied';
    approved?: boolean;
  },
) {
  return (approve: boolean, event: Event) => {
    const root = (
      event.currentTarget as HTMLElement
    ).getRootNode() as ShadowRoot;
    const remember =
      !!root.querySelector<HTMLInputElement>('[part=remember]')?.checked;
    element.emit(approve ? 'chat-tool-approve' : 'chat-tool-deny', {
      messageId: element.message?.id,
      toolCallId: part.id,
      remember,
    });
  };
}

/** Creates the renderer of a collapsible input or output block. */
function createToolBlock(
  index: number,
  element: WarChatMessageHost,
  t: WarChatMessages,
) {
  return (kind: 'input' | 'output', value: unknown) => {
    if (value === undefined) return nothing;
    const key = `${index}:${kind}`;
    const full = element.expanded.has(key);
    const { text, truncated } = formatJson(value, full ? Infinity : 20000);
    return html`<details part="tool-${kind}">
      <summary>${kind === 'input' ? t.toolInput : t.toolOutput}</summary>
      <pre>${text}</pre>
      ${
        truncated
          ? html`<button
              type="button"
              part="show-all"
              @click=${() => (element.expanded = new Set([...element.expanded, key]))}
            >
              ${t.showAll}
            </button>`
          : nothing
      }
    </details>`;
  };
}
