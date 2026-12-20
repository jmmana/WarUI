import { type WarTourStep, parseMarkdown, safeHref, keyCaps } from './tour-model.js';
import { html, nothing } from 'lit';
import { getTourHost } from './tour-host.js';
import { WarTourBaseText } from './tour-base-text.js';

/** Body, field and progress rendering of the tour. */
export abstract class WarTourBaseRender extends WarTourBaseText {
  private renderBody(step: WarTourStep): unknown {
    const host = getTourHost(this);
    if (this.stepTemplate) {
      try {
        return this.stepTemplate(step, this.index);
      } catch (error) {
        this.fail(error);
        // Falls back to the default body below.
      }
    }
    const lines = step.markdown ? parseMarkdown(step.markdown) : [];
    const mac = /Mac|iP(hone|ad)/.test(
      this.ownerDocument.defaultView?.navigator.userAgent ?? '',
    );
    return html`${this.renderMedia(step)}
    ${step.text ? html`<p>${this.isolate(host.fill(step.text))}</p>` : nothing}
    ${lines
      .filter((line) => !line.list)
      .map((line) => html`<p>${host.tokens(line.tokens)}</p>`)}
    ${
      lines.some((line) => line.list) || step.list
        ? html`<ul>
            ${lines
              .filter((line) => line.list)
              .map((line) => html`<li>${host.tokens(line.tokens)}</li>`)}
            ${(step.list ?? []).map(
              (item) => html`<li>${host.fill(item)}</li>`,
            )}
          </ul>`
        : nothing
    }
    ${
      step.shortcut
        ? html`<p>
            ${keyCaps(step.shortcut, mac).map(
              (key) => html`<kbd>${key}</kbd> `,
            )}
          </p>`
        : nothing
    }
    ${step.slot ? html`<slot name=${step.slot}></slot>` : nothing}
    ${(step.form ?? []).map((field) => this.renderField(field))}`;
  }
  private renderMedia(step: WarTourStep): unknown {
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
  private renderField(field: NonNullable<WarTourStep['form']>[number]) {
    const host = getTourHost(this);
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
  private renderProgress(): unknown {
    const host = getTourHost(this);
    const visible = this.visibleSteps;
    const position = visible.indexOf(this.index) + 1;
    if (this.progress === 'none') return nothing;
    if (this.progress === 'bar')
      return html`<progress
        max=${visible.length}
        value=${position}
        aria-label=${host.counter}
      ></progress>`;
    if (this.progress === 'dots' && visible.length <= this.maxDots)
      return html`<span class="dots" role="group" aria-label=${host.counter}>
        ${visible.map((index, i) => {
          const allowed =
            this.jumpable === 'all' ||
            (this.jumpable === 'visited' && host.visited.has(index));
          return html`<button
            type="button"
            class="dot"
            title=${host.fill(this.allSteps[index]!.title)}
            aria-label=${host.fill(this.allSteps[index]!.title)}
            aria-current=${index === this.index ? 'step' : 'false'}
            ?disabled=${!allowed && index !== this.index}
            @click=${() => this.goTo(index, 'button')}
          >
            ${this.format(i + 1)}
          </button>`;
        })}
      </span>`;
    return html`<span>${host.counter}</span>`;
  }
}
