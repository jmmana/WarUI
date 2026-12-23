import { html, type TemplateResult, nothing } from 'lit';
import type { FieldsHost } from './features.js';
import { live } from 'lit/directives/live.js';
import { type FieldContext, PLAIN_NUMBER, holdStepper, stopRepeat, stepField, commitField, createFieldContext, scrubField } from './war-color-picker-fields-scrub.js';
import { report, opts, rec, num, type Spec } from './war-color-picker-fields-internals.js';
import { readAny } from './war-color-picker-fields-parse.js';
import { apply, liveBase, discardLive, livePreview, flushLive } from './war-color-picker-fields-live.js';

/** Smart paste: a number fills this channel, a whole colour replaces the colour. */
function pasteIntoField(ctx: FieldContext, e: ClipboardEvent): void {
  const { host, spec, key, model, map, bad } = ctx;
  const input = e.target as HTMLInputElement;
  const text = e.clipboardData?.getData('text')?.trim() ?? '';
  const all =
    input.selectionStart === input.selectionEnd ||
    (input.selectionStart === 0 && input.selectionEnd === input.value.length);
  if (!text || !all || host.disabled || host.readonly) return;
  if (PLAIN_NUMBER.test(text)) {
    e.preventDefault();
    map.delete(key);
    const fail = spec.enter(text);
    if (fail) report(host, key, text, fail, model);
    else bad.delete(key);
    host.event('paste', {
      target: 'channel',
      field: key,
      kind: 'number',
      value: text,
    });
    host.requestUpdate();
    return;
  }
  const r = readAny(host, text);
  if (!('color' in r)) return;
  e.preventDefault();
  map.delete(key);
  apply(host, r.color);
  host.event('parse', { input: text, format: r.format, color: r.color });
  host.event('paste', {
    target: 'channel',
    field: key,
    kind: 'color',
    format: r.format,
  });
  host.requestUpdate();
}


/** Renders one stepper button of a numeric field. */
function renderStepButton(ctx: FieldContext, direction: number, word: string) {
  const { host, spec } = ctx;
  return html`<button
    type="button"
    tabindex="-1"
    data-step=${direction}
    aria-label=${`${word} ${spec.title}`}
    ?disabled=${host.disabled || host.readonly}
    @pointerdown=${(e: PointerEvent) => {
      if (e.button === 0) holdStepper(ctx, direction);
    }}
    @pointerup=${() => stopRepeat(host)}
    @pointerleave=${() => stopRepeat(host)}
    @pointercancel=${() => stopRepeat(host)}
    @click=${(e: MouseEvent) => e.detail === 0 && stepField(ctx, direction, 1)}
  >
    ${direction > 0 ? '+' : '-'}
  </button>`;
}


/** Handles Enter, Escape and the stepping keys of a field input. */
function handleFieldKey(ctx: FieldContext, e: KeyboardEvent): void {
  const { host, key, numeric, map, bad } = ctx;
  const { commitOn } = opts(host);
  if (e.key === 'Enter') {
    if (!rec(host).submitOnEnter) e.preventDefault();
    if (commitOn !== 'blur') commitField(ctx);
    return;
  }
  if (e.key === 'Escape' && (map.has(key) || bad.has(key) || liveBase.has(host))) {
    e.preventDefault();
    e.stopPropagation();
    discardLive(host);
    map.delete(key);
    bad.delete(key);
    host.requestUpdate();
    return;
  }
  const dir =
    e.key === 'ArrowUp' || e.key === 'PageUp'
      ? 1
      : e.key === 'ArrowDown' || e.key === 'PageDown'
        ? -1
        : 0;
  if (!dir || !numeric) return;
  e.preventDefault();
  stepField(
    ctx,
    dir,
    e.key.startsWith('Page')
      ? num(host, 'pageStep', 10)
      : e.shiftKey
        ? num(host, 'shiftStepMultiplier', 10)
        : e.altKey
          ? num(host, 'altStepMultiplier', 0.1)
          : 1,
  );
}


/** One editable field: draft handling, commit policy, steppers, keys, scrubbing and messages. */
export function field(host: FieldsHost, spec0: Spec): TemplateResult {
  const ctx = createFieldContext(host, spec0);
  const { spec, key, model, numeric, map, problem, show } = ctx;
  const { commitOn } = opts(host);
  const errorId = `${host.panelId}-${key}-error`;
  return html`<div class="cell">
    <label
      ><span
        class=${numeric && rec(host).scrubbable ? 'scrub' : ''}
        @pointerdown=${numeric && rec(host).scrubbable
          ? (e: PointerEvent) => scrubField(ctx, e)
          : nothing}
        >${spec.label}</span
      ><input
        data-f=${key}
        inputmode=${numeric ? 'decimal' : 'text'}
        autocomplete="off"
        spellcheck="false"
        aria-label=${spec.title}
        aria-invalid=${problem ? 'true' : 'false'}
        aria-describedby=${show ? errorId : nothing}
        ?disabled=${host.disabled}
        ?readonly=${host.readonly}
        .value=${live(map.get(key)?.text ?? model)}
        @input=${(e: Event) => {
          const text = (e.target as HTMLInputElement).value;
          map.set(key, { text, base: model });
          livePreview(host, spec, text);
        }}
        @paste=${numeric && rec(host).smartChannelPaste
          ? (e: ClipboardEvent) => pasteIntoField(ctx, e)
          : nothing}
        @blur=${() => {
          flushLive(host, spec, map.get(key)?.text);
          if (commitOn !== 'enter') commitField(ctx);
        }}
        @keydown=${(e: KeyboardEvent) => handleFieldKey(ctx, e)} /></label
    >${
      numeric && rec(host).showSteppers
        ? html`${renderStepButton(ctx, -1, 'Decrease')}${renderStepButton(ctx, 1, 'Increase')}`
        : nothing
    }${
      show
        ? html`<span id=${errorId} class="err">${problem!.message}</span>`
        : nothing
    }
  </div>`;
}
