import {
  type WarTextAreaPromptStatus,
  type WarTextAreaPromptItem,
  evaluateTicketPrompts,
  analyzeSmsText,
} from './text-area-patterns-helpers.js';
import { nothing, html, type TemplateResult } from 'lit';
import { getMessage } from './text-area-i18n-messages.js';
import { focusTextarea } from './text-area-selection.js';
import { applyEditedValue } from './text-area-value-commit.js';
import type { WarTextAreaHost } from './text-area-host.js';

/** Resolve ticket prompts for the text area. */
export function resolveTicketPrompts(
  host: WarTextAreaHost,
): readonly WarTextAreaPromptStatus[] {
  const source: readonly WarTextAreaPromptItem[] =
    Array.isArray(host.prompts) && host.prompts.length > 0
      ? host.prompts
      : [
          {
            id: 'steps',
            label: getMessage(host, 'textAreaPromptSteps'),
            snippet: `## ${getMessage(host, 'textAreaPromptSteps')}\n1. `,
            keywords: ['steps', 'reproduce', 'pasos', 'reproducir'],
          },
          {
            id: 'expected',
            label: getMessage(host, 'textAreaPromptExpected'),
            snippet: `## ${getMessage(host, 'textAreaPromptExpected')}\n`,
            keywords: ['expected', 'esperado'],
          },
          {
            id: 'actual',
            label: getMessage(host, 'textAreaPromptActual'),
            snippet: `## ${getMessage(host, 'textAreaPromptActual')}\n`,
            keywords: ['actual', 'observed', 'resultado actual'],
          },
          {
            id: 'env',
            label: getMessage(host, 'textAreaPromptEnvironment'),
            snippet: `## ${getMessage(host, 'textAreaPromptEnvironment')}\n`,
            keywords: ['environment', 'browser', 'os', 'entorno'],
          },
        ];
  return evaluateTicketPrompts(host.value, source);
}

/** Insert prompt snippet for the text area. */
export function handleInsertPromptSnippet(
  host: WarTextAreaHost,
  item: WarTextAreaPromptItem,
): void {
  if (host.isEffectivelyDisabled || host.readOnly) return;
  const snippet = item.snippet || `## ${item.label}\n`;
  const prefix =
    host.value.length === 0 ? '' : host.value.endsWith('\n') ? '\n' : '\n\n';
  const nextText = `${host.value}${prefix}${snippet}`;
  const caret = nextText.length;
  applyEditedValue(host, nextText, caret, caret, 'programmatic', {
    groupKind: 'discrete',
  });
  focusTextarea(host, undefined, false);
}

/** Render ticket prompts for the text area. */
export function renderTicketPrompts(
  host: WarTextAreaHost,
  isTicket: boolean,
): typeof nothing | TemplateResult<1> {
  if (
    !isTicket &&
    (!Array.isArray(host.prompts) || host.prompts.length === 0)
  ) {
    return nothing;
  }
  const items = resolveTicketPrompts(host);
  return html`<div
    part="ticket-prompts"
    id=${host.promptsId}
    class="ticket-prompts"
    role="region"
    aria-label=${getMessage(host, 'textAreaPromptsLabel')}
  >
    ${items.map(
      (item) =>
        html`<button
          type="button"
          class=${`prompt-chip ${item.done ? 'is-done' : ''}`}
          aria-label=${getMessage(
            host,
            item.done ? 'textAreaPromptCompleted' : 'textAreaPromptPending',
            { label: item.label },
          )}
          aria-pressed=${item.done ? 'true' : 'false'}
          ?disabled=${host.isEffectivelyDisabled || host.readOnly}
          title=${item.hint ?? nothing}
          @click=${() => handleInsertPromptSnippet(host, item)}
        >
          <span aria-hidden="true">${item.done ? '✓' : '○'}</span>
          <span>${item.label}</span>
        </button>`,
    )}
  </div>`;
}

/** Render sms status for the text area. */
export function renderSmsStatus(
  host: WarTextAreaHost,
): typeof nothing | TemplateResult<1> {
  if (host.pattern !== 'sms') return nothing;
  const analysis = analyzeSmsText(host.value, host.smsRules);
  const encLabel = analysis.encoding === 'gsm7' ? 'GSM-7' : 'UCS-2';
  return html`<div
    part="sms-status"
    id=${host.smsStatusId}
    class="sms-bar"
    role="status"
    aria-live="polite"
  >
    <span>
      ${encLabel} ·
      ${getMessage(host, 'textAreaSmsSegments', { count: analysis.segments })} ·
      ${getMessage(host, 'textAreaSmsRemaining', { remaining: analysis.remaining })}
    </span>
    ${
      analysis.encodingSwitched
        ? html`<span part="sms-warning" class="sms-warning">
            ${getMessage(host, 'textAreaSmsEncodingWarning', {
              limit: analysis.singleLimit,
            })}
          </span>`
        : nothing
    }
  </div>`;
}
