/* eslint-disable */
// @ts-nocheck
import { html, nothing } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import type { WarDataViewTemplateResult } from '../types.js';
import { styleMap } from 'lit/directives/style-map.js';
import type { WarDataViewItem, WarDataViewKey, WarDataViewGroupContext } from '../types.js';
import { dataViewFeatures as F } from '../features.js';

export function render(host: any): WarDataViewTemplateResult {
  let index = 0;
  return html`${host.localGroups.map((group, g) => {
    const entries = (
      group as unknown as {
        entries: [WarDataViewKey, WarDataViewItem][];
      }
    ).entries;
    const template =
      host.layoutGroupHeaderTemplates?.[host.layout] ??
      host.groupHeaderTemplate;
    const id = `group-${g}`;
    const headerClass = (g: WarDataViewGroupContext): string => {
      const extra = host.groupOptions?.groupHeaderClass;
      return (typeof extra === 'function' ? extra(g) : extra) ?? '';
    };
    const level = group.level ?? 0;
    const position = host.groupOptions?.groupSummaryPosition ?? 'header';
    const sticky = F.stickyFor?.(host.stickyGroupHeaders, level) ?? {
      on: host.stickyGroupHeaders === true,
      top: '0px',
    };
    return html`<div
      role="presentation"
      part="group"
      data-level=${level}
      style=${styleMap({
        'padding-inline-start': `${level * host.groupIndent}px`,
        '--war-data-view-section-spacing':
          F.sectionGapFor?.(host.groupOptions) ?? '0px',
      })}
    >
      <div
        role="heading"
        aria-level=${level + 3}
        part="group-header"
        class=${headerClass(group)}
        data-key=${group.key}
        data-sticky=${String(sticky.on)}
        style=${styleMap(sticky.on ? { 'inset-block-start': sticky.top } : {})}
      >
        ${F.renderGroupCheckbox?.(host as never, group as never)}${
          template
            ? html`<div
                role="button"
                tabindex="0"
                id="${id}-header"
                aria-setsize=${group.siblings ?? nothing}
                aria-posinset=${group.position ?? nothing}
                aria-expanded=${String(!group.collapsed)}
                aria-controls="${id}-region"
                @click=${(event: Event) =>
                  F.isGroupToggleEvent?.(event) !== false && group.toggle()}
                @keydown=${(event: KeyboardEvent) => {
                  if (
                    event.target === event.currentTarget &&
                    (event.key === 'Enter' || event.key === ' ')
                  ) {
                    event.preventDefault();
                    group.toggle();
                  }
                }}
              >
                ${host.safeTemplate(() => template(group))}
              </div>`
            : html`<button
                type="button"
                id="${id}-header"
                aria-setsize=${group.siblings ?? nothing}
                aria-posinset=${group.position ?? nothing}
                aria-expanded=${String(!group.collapsed)}
                aria-controls="${id}-region"
                @click=${() => group.toggle()}
              >
                ${group.label}${group.countText ? ` ${group.countText}` : ''}${group.summaryText && position !== 'footer' ? ` — ${group.summaryText}` : ''}
              </button>`
        }
      </div>
      ${
        group.collapsed
          ? nothing
          : html`<div
              role="group"
              id="${id}-region"
              aria-labelledby="${id}-header"
              style=${styleMap(F.sectionStyle?.(group, host.groupOptions) ?? {})}
            >
              ${
                group.count === 0 && host.groupOptions?.emptyGroupMessage
                  ? html`<div part="group-empty">
                      ${host.groupOptions.emptyGroupMessage}
                    </div>`
                  : nothing
              }
              ${entries.map(([key, item], at) =>
                host.rowTemplate(key, item, index++, entries[at - 1]?.[1]),
              )}
            </div>`
      }
      ${
        group.summaryText && position !== 'header' && !group.collapsed
          ? html`<div part="group-footer">${group.summaryText}</div>`
          : nothing
      }
      ${
        host.groupOptions?.groupFooterTemplate && !group.collapsed
          ? html`<div part="group-footer">
              ${host.safeTemplate(() =>
                host.groupOptions!.groupFooterTemplate!(group),
              )}
            </div>`
          : nothing
      }
    </div>`;
  })}${
    host.groupOptions?.grandTotal
      ? html`<div part="grand-total">
          ${F.grandTotalText?.(
            host.visible().map(([, item]) => item),
            host.groupOptions,
          )}
        </div>`
      : nothing
  }`;
}
