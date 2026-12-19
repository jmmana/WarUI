import { html, nothing, type TemplateResult } from 'lit';
import { live } from 'lit/directives/live.js';
import { repeat } from 'lit/directives/repeat.js';
import { formatDate, formatNumber, safeMarkup } from './logic.js';
import type { WarRadioGroupOption } from './types.js';
import { tones } from './radio-group-constants.js';
import type { RadioGroupHost } from './radio-group-host.js';
import type { WarRadioGroup } from './war-radio-group.js';

/** Executes priceText for WarRadioGroup. */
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

/** Executes facts for WarRadioGroup. */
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

import { computeOptionMeta, renderOptionBody, renderRadioInput, type OptionMeta } from './radio-group-render-options.js';

/** Renders optional option tooltip, reveal panel, and audio/video media player. */
function renderOptionOverlays(host: RadioGroupHost, item: WarRadioGroupOption, index: number, checked: boolean) {
  return html`
    ${
      item.tooltip && host.tip === item.value
        ? html`<div
            class="tooltip"
            part="tooltip"
            role="tooltip"
            id=${`tip-${index}`}
          >
            ${item.tooltip}
          </div>`
        : nothing
    }
    ${
      checked && item.content
        ? html`<div class="reveal">${item.content}</div>`
        : nothing
    }
    ${
      item.media
        ? item.media.type === 'audio'
          ? html`<audio
              controls
              preload="none"
              src=${item.media.src}
              aria-label=${host.labelOf(item)}
            ></audio>`
          : html`<video
              controls
              preload="none"
              src=${item.media.src}
              aria-label=${host.labelOf(item)}
            ></video>`
        : nothing
    }
  `;
}

/** Executes renderOption for WarRadioGroup. */
export function renderOption(host: RadioGroupHost, item: WarRadioGroupOption, index: number, tabStop: WarRadioGroupOption | undefined, count: number,): TemplateResult {
  const meta = computeOptionMeta(host, item, index);
  const { checked, off, id, show, hide } = meta;
  return html`<div class="item" @mouseenter=${show} @mouseleave=${hide}>
    <label
      part=${checked ? 'option option-checked' : 'option'}
      id=${id ?? nothing}
      data-testid=${
        host.testId ? `${host.testId}-option-${item.value}` : nothing
      }
      data-state=${checked ? 'checked' : 'unchecked'}
      data-tone=${host.palette ? tones[index % tones.length] : nothing}
      ?data-checked=${checked}
      ?data-disabled=${off}
    >
      ${renderRadioInput(host, item, index, tabStop, count, meta)}
      ${
        host.shortcuts && host.showHints && index < 9
          ? html`<kbd aria-hidden="true">${index + 1}</kbd>`
          : nothing
      }
      ${renderOptionBody(host, item, index, meta)}
    </label>
    ${renderOptionOverlays(host, item, index, checked)}
  </div>`;
}


/** Renders the windowed virtual scroll slice of radio options. */
function renderVirtualRadioList(host: RadioGroupHost, items: readonly WarRadioGroupOption[], option: (item: WarRadioGroupOption) => TemplateResult) {
    const size = 30;
    const start = Math.min(
      host.scrollStart,
      Math.max(items.length - size, 0),
    );
    const slice = items.slice(start, start + size);
    return html`<div
        class="spacer"
        data-space=${start * host.itemHeight}
      ></div>
      ${repeat(slice, (item) => item.value, option)}
      <div
        class="spacer"
        data-space=${
          Math.max(items.length - start - size, 0) * host.itemHeight
        }
      ></div>`;
}

/** Executes renderList for WarRadioGroup. */
export function renderList(host: RadioGroupHost): unknown {
  const items = host.visible;
  const enabled = items.filter((item) => !host.isOff(item));
  const focused = host.selectOnFocus
    ? undefined
    : enabled.find((item) => item.value === host.active);
  const tabStop =
    focused ??
    enabled.find((item) => item.value === host.value) ??
    enabled[0];
  const option = (item: WarRadioGroupOption) =>
    host.renderOption(item, items.indexOf(item), tabStop, items.length);
  if (host.virtual) return renderVirtualRadioList(host, items, option);
  const groups = new Map<string, WarRadioGroupOption[]>();
  for (const item of items) {
    const name = item.group ?? '';
    groups.set(name, [...(groups.get(name) ?? []), item]);
  }
  if (groups.size === 1 && groups.has(''))
    return repeat(items, (item) => item.value, option);
  return [...groups].map(([name, list], at) => {
    if (!name) return list.map(option);
    const closed = host.collapsed.has(name);
    return html`<div
      class="set"
      role="group"
      aria-labelledby=${`group-${at}`}
    >
      <button
        type="button"
        class="heading"
        part="heading"
        id=${`group-${at}`}
        aria-expanded=${closed ? 'false' : 'true'}
        @click=${() => {
          const next = new Set(host.collapsed);
          if (!next.delete(name)) next.add(name);
          host.collapsed = next;
        }}
      >
        ${name}
      </button>
      ${closed ? nothing : list.map(option)}
    </div>`;
  });
}
