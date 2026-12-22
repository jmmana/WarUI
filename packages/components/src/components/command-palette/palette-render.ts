import { html, nothing, type TemplateResult } from 'lit';
import { lookupMessage } from '../../base/messages.js';
import type { WarCommandItem } from './command-palette-types.js';
import type { PaletteController } from './palette-controller.js';

/** One result row, with its icon column when the list has icons. */
function renderOption(
  controller: PaletteController,
  item: WarCommandItem,
  hasIcons: boolean,
): TemplateResult {
  const index = controller.results.indexOf(item);
  const isActive = index === controller.active;
  return html`<div
    part=${isActive ? 'option active' : 'option'}
    id="option-${index}"
    role="option"
    aria-selected=${isActive ? 'true' : 'false'}
    @pointermove=${() => controller.setActive(index)}
    @click=${() => controller.select(index)}
  >
    ${
      hasIcons
        ? html`<span part="icon" aria-hidden="true"
            ><slot name="icon-${item.id}">${item.icon}</slot></span
          >`
        : nothing
    }
    <span class="text">
      <span part="title">${item.title}</span>
      ${
        item.description
          ? html`<span part="description">${item.description}</span>`
          : nothing
      }
    </span>
  </div>`;
}

/** The result list, grouped under headings. */
function renderList(
  controller: PaletteController,
  label: string,
): TemplateResult {
  const hasIcons =
    controller.results.some((item) => item.icon) ||
    controller.host.querySelector('[slot^="icon-"]') !== null;
  return html`<div
    part="listbox"
    id="listbox"
    role="listbox"
    aria-label=${label}
    @mousedown=${(event: Event) => event.preventDefault()}
  >
    ${controller.groups.map(
      ([name, items], group) =>
        html`<div
          part="group"
          role="group"
          aria-labelledby=${name ? `group-${group}` : nothing}
        >
          ${
            name
              ? html`<div
                  part="group-label"
                  id="group-${group}"
                  role="presentation"
                >
                  ${name}
                </div>`
              : nothing
          }
          ${items.map((item) => renderOption(controller, item, hasIcons))}
        </div>`,
    )}
  </div>`;
}

/** Loading, empty or error message, and the results. */
export function renderPalette(
  controller: PaletteController,
  locale: string,
): TemplateResult {
  const { state, results, host } = controller;
  const count = results.length;
  const key =
    state === 'loading'
      ? 'commandPaletteLoading'
      : state === 'error'
        ? ''
        : count
          ? 'commandPaletteCount'
          : 'commandPaletteEmpty';
  return html`<div
      part="status"
      role="status"
      class=${key && key !== 'commandPaletteCount' ? '' : 'sr-only'}
    >
      ${key ? lookupMessage(key, locale, { count }) : nothing}
    </div>
    ${
      state === 'error'
        ? html`<div part="error" role="alert">
            ${lookupMessage('commandPaletteError', locale)}<br />
            <button
              part="retry"
              type="button"
              @click=${() => controller.retry()}
            >
              ${lookupMessage('commandPaletteRetry', locale)}
            </button>
          </div>`
        : nothing
    }
    ${renderList(
      controller,
      host.label || lookupMessage('commandPaletteLabel', locale),
    )}`;
}
