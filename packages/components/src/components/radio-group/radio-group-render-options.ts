import { html, nothing } from 'lit';
import { live } from 'lit/directives/live.js';
import 'lit/directives/repeat.js';
import { formatDate, formatNumber, safeMarkup } from './logic.js';
import type { WarRadioGroupOption } from './types.js';
import './radio-group-constants.js';
import type { RadioGroupHost } from './radio-group-host.js';

/** Executes priceText for WarRadioGroup. @exception default-path */
export function priceText(host: RadioGroupHost, item: WarRadioGroupOption): string {
  const price =
    host.billing === 'yearly' && item.priceYearly !== undefined
      ? item.priceYearly
      : item.price;
  if (price === undefined) return '';
  return formatNumber(price, host.effectiveLocale, {
    ...(host.currency ? { style: 'currency', currency: host.currency } : {}),
    ...host.numberFormat,
  });
}

/** Executes facts for WarRadioGroup. @exception default-path */
export function facts(host: RadioGroupHost, item: WarRadioGroupOption): string[] {
  const facts = [host.priceText(item)];
  if (item.quantity !== undefined)
    facts.push(
      formatNumber(
        item.quantity,
        host.effectiveLocale,
        host.unit
          ? { style: 'unit', unit: host.unit, ...host.numberFormat }
          : host.numberFormat,
      ),
    );
  if (item.date)
    facts.push(formatDate(item.date, host.effectiveLocale, host.dateFormat));
  if (item.availability !== undefined)
    facts.push(host.text('left', { count: item.availability }));
  return facts.filter(Boolean);
}

/** Renders optional image, icon, avatar, or color swatch visuals for an option label. @exception default-path */
function renderOptionVisuals(host: RadioGroupHost, item: WarRadioGroupOption, label: string) {
  return html`${
      item.image
        ? html`<img
            src=${item.image}
            alt=${item.imageAlt ?? ''}
            loading="lazy"
            @error=${(event: Event) => {
              (event.target as HTMLElement).hidden = true;
            }}
          />`
        : nothing
    }
    ${item.icon ? html`<span aria-hidden="true">${item.icon}</span>` : nothing}
    ${
      item.avatar || item.person
        ? item.avatar
          ? html`<img class="avatar" src=${item.avatar} alt="" />`
          : html`<span class="avatar" aria-hidden="true"
              >${label
                .split(/\s+/)
                .map((word) => word[0])
                .slice(0, 2)
                .join('')}</span
            >`
        : nothing
    }
    ${
      host.variant === 'swatch'
        ? html`<span
            class="swatch"
            data-color=${item.color ?? ''}
            aria-hidden="true"
          ></span>`
        : nothing
    }
`;
}

/** Executes content for WarRadioGroup. @exception default-path */
export function content(host: RadioGroupHost, item: WarRadioGroupOption, index: number, checked: boolean,): unknown {
  if (host.itemTemplate) {
    try {
      return html`<span id=${`label-${index}`}
        >${host.itemTemplate(item, {
          checked,
          disabled: host.isOff(item),
        })}</span
      >`;
    } catch (error) {
      host.emit('error', { source: 'template', error });
    }
  }
  const label = host.labelOf(item);
  const slotted = [...host.children].some(
    (child) => child.slot === `option-${item.value}`,
  );
  return html`${renderOptionVisuals(host, item, label)}
    <span
      class="text"
      id=${`label-${index}`}
      dir="auto"
      title=${host.truncate ? label : nothing}
      ><bdi
        >${
          slotted
            ? html`<slot name=${`option-${item.value}`}>${label}</slot>`
            : item.labelHtml
              ? safeMarkup(item.labelHtml, host.ownerDocument)
              : label
        }</bdi
      ></span
    >`;
}

/** Computes option selection/disabled state, facts, badge, describedby list, and tooltip handlers. @exception default-path */
export function computeOptionMeta(host: RadioGroupHost, item: WarRadioGroupOption, index: number) {
  const checked = item.value === host.value;
  const off = host.isOff(item);
  const facts = host.facts(item);
  const badge = item.recommended ? host.text('best') : item.badge;
  const reason = off ? item.disabledReason : undefined;
  const described = [
    item.description ? `description-${index}` : '',
    facts.length ? `facts-${index}` : '',
    badge ? `badge-${index}` : '',
    reason ? `reason-${index}` : '',
    item.helpText ? `help-${index}` : '',
    item.tooltip && host.tip === item.value ? `tip-${index}` : '',
  ]
    .filter(Boolean)
    .join(' ');
  const id = host.optionId?.(item);
  const show = () => {
    if (item.tooltip) host.tip = item.value;
  };
  const hide = () => {
    if (host.tip === item.value) host.tip = '';
  };
  return { checked, off, facts, badge, reason, described, id, show, hide };
}

/** Renders the native `<input type="radio">` control inside an option label. @exception default-path */
export function renderRadioInput(host: RadioGroupHost, item: WarRadioGroupOption, index: number, tabStop: WarRadioGroupOption | undefined, count: number, meta: ReturnType<typeof computeOptionMeta>) {
  const { checked, off, reason, described, show, hide } = meta;
  return html`
      <input
        type="radio"
        name="option"
        .value=${item.value}
        .checked=${live(checked)}
        ?disabled=${off && !reason}
        aria-disabled=${off || host.readOnly ? 'true' : nothing}
        tabindex=${item === tabStop ? 0 : -1}
        aria-posinset=${index + 1}
        aria-setsize=${count}
        aria-keyshortcuts=${
          host.shortcuts && index < 9 ? String(index + 1) : nothing
        }
        aria-labelledby=${`label-${index}`}
        aria-describedby=${described || nothing}
        @focus=${() => {
          host.active = item.value;
          show();
          host.interact('focus');
          host.requestUpdate();
        }}
        @blur=${hide}
        @click=${(event: MouseEvent) => {
          if (off || host.readOnly || host.busy) event.preventDefault();
          else if (checked) host.choose(item.value);
        }}
        @change=${(event: Event) => {
          event.stopPropagation();
          host.choose(item.value);
        }}
      />
  `;
}

/** Renders badge, description, facts, feature list, disabled reason, and help text for an option. */
function renderOptionDetails(item: WarRadioGroupOption, index: number, facts: string[], badge: string | undefined, reason: string | undefined) {
  return html`
        ${
          badge
            ? html`<span class="badge" id=${`badge-${index}`}>${badge}</span>`
            : nothing
        }
        ${
          item.description
            ? html`<span
                class="description"
                part="description"
                id=${`description-${index}`}
                >${item.description}</span
              >`
            : nothing
        }
        ${
          facts.length
            ? html`<span class="note numbers" id=${`facts-${index}`}
                >${facts.join(' · ')}</span
              >`
            : nothing
        }
        ${
          item.features
            ? html`<span class="note"
                >${item.features.map(
                  (feature) => html`<span class="note">✓ ${feature}</span>`,
                )}</span
              >`
            : nothing
        }
        ${
          reason
            ? html`<span class="note" id=${`reason-${index}`}
                >${reason}</span
              >`
            : nothing
        }
        ${
          item.helpText
            ? html`<span class="note" id=${`help-${index}`}
                >${item.helpText}</span
              >`
            : nothing
        }
      </span>
  `;
}

/** Renders the primary label content and supporting details inside an option label. @exception default-path */
export function renderOptionBody(host: RadioGroupHost, item: WarRadioGroupOption, index: number, meta: ReturnType<typeof computeOptionMeta>) {
  const { checked, facts, badge, reason } = meta;
  return html`
      <span class="body">
        ${host.content(item, index, checked)}
        ${renderOptionDetails(item, index, facts, badge, reason)}
      </span>
  `;
}

export type OptionMeta = ReturnType<typeof computeOptionMeta>;
