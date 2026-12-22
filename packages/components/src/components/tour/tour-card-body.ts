import { html, nothing } from 'lit';
import {
  type WarTourStep,
  type WarTourToken,
  parseMarkdown,
  safeHref,
  keyCaps,
} from './tour-model.js';
import type { TourHost } from './tour-host.js';

/** Renders the body of the current step. */
export function renderBody(host: TourHost, step: WarTourStep): unknown {
  if (host.stepTemplate) {
    try {
      return host.stepTemplate(step, host.index);
    } catch (error) {
      host.fail(error);
      // Falls back to the default body below.
    }
  }
  const lines = step.markdown ? parseMarkdown(step.markdown) : [];
  const mac = /Mac|iP(hone|ad)/.test(
    host.ownerDocument.defaultView?.navigator.userAgent ?? '',
  );
  return html`${renderMedia(host, step)}
  ${step.text ? html`<p>${host.isolate(host.fill(step.text))}</p>` : nothing}
  ${lines
    .filter((line) => !line.list)
    .map((line) => html`<p>${getTourTokens(host, line.tokens)}</p>`)}
  ${
    lines.some((line) => line.list) || step.list
      ? html`<ul>
          ${lines
            .filter((line) => line.list)
            .map((line) => html`<li>${getTourTokens(host, line.tokens)}</li>`)}
          ${(step.list ?? []).map((item) => html`<li>${host.fill(item)}</li>`)}
        </ul>`
      : nothing
  }
  ${
    step.shortcut
      ? html`<p>
          ${keyCaps(step.shortcut, mac).map((key) => html`<kbd>${key}</kbd> `)}
        </p>`
      : nothing
  }
  ${step.slot ? html`<slot name=${step.slot}></slot>` : nothing}
  ${(step.form ?? []).map((field) => renderField(host, field))}`;
}

/** Renders the media of a step. */
export function renderMedia(host: TourHost, step: WarTourStep): unknown {
  const media = step.image ? safeHref(step.image) || step.image : '';
  return html`${
    media && /^(https?:|data:image\/|\/|\.)/.test(media)
      ? html`<img src=${media} alt=${step.alt ?? ''} loading="lazy" />`
      : nothing
  }
  ${
    step.video && safeHref(step.video)
      ? html`<video
          src=${step.video}
          aria-label=${step.alt ?? ''}
          controls
          preload="none"
        ></video>`
      : nothing
  }`;
}

/** Renders one form field of a step. */
export function renderField(
  host: TourHost,
  field: NonNullable<WarTourStep['form']>[number],
) {
  const change = (event: Event) => {
    const input = event.target as HTMLInputElement;
    host.answers[field.name] =
      input.type === 'checkbox' ? input.checked : input.value;
  };
  return html`<label
    >${field.label}
    ${
      field.type === 'select'
        ? html`<select name=${field.name} @change=${change}>
            <option value=""></option>
            ${(field.options ?? []).map(
              (option) => html`<option>${option}</option>`,
            )}
          </select>`
        : html`<input
            name=${field.name}
            type=${field.type ?? 'text'}
            ?required=${field.required}
            @input=${change}
          />`
    }</label
  >`;
}

/** Renders the step progress indicator. */
export function renderProgress(host: TourHost): unknown {
  const visible = host.visibleSteps;
  const position = visible.indexOf(host.index) + 1;
  if (host.progress === 'none') return nothing;
  if (host.progress === 'bar')
    return html`<progress
      max=${visible.length}
      value=${position}
      aria-label=${host.counter}
    ></progress>`;
  if (host.progress === 'dots' && visible.length <= host.maxDots)
    return html`<span class="dots" role="group" aria-label=${host.counter}>
      ${visible.map((index, i) => {
        const allowed =
          host.jumpable === 'all' ||
          (host.jumpable === 'visited' && host.visited.has(index));
        return html`<button
          type="button"
          class="dot"
          title=${host.fill(host.allSteps[index]!.title)}
          aria-label=${host.fill(host.allSteps[index]!.title)}
          aria-current=${index === host.index ? 'step' : 'false'}
          ?disabled=${!allowed && index !== host.index}
          @click=${() => host.goTo(index, 'button')}
        >
          ${host.format(i + 1)}
        </button>`;
      })}
    </span>`;
  return html`<span>${host.counter}</span>`;
}

/** Reads the current value of the tour style tokens. */
export function getTourTokens(host: TourHost, tokens: WarTourToken[]) {
  return tokens.map((token) => {
    const text = host.fill(token.text);
    if (token.kind === 'bold') return html`<strong>${text}</strong>`;
    if (token.kind === 'italic') return html`<em>${text}</em>`;
    if (token.kind === 'code') return html`<code>${text}</code>`;
    if (token.kind === 'link')
      return html`<a
        href=${token.href}
        target=${token.href.startsWith('#') ? '_self' : '_blank'}
        rel="noopener"
        >${text}</a
      >`;
    return text;
  });
}
