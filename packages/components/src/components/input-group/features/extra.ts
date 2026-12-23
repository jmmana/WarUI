/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-return */
import { html, nothing } from 'lit';
import { defaultRules } from '../input-group-rules.js';

type Host = Record<string, any>;
type Row = Record<string, any>;
export function render(host: Host) {
  const values: Row = host.values;
  if (host.pattern === 'password') return renderPasswordMeter(host, values);
  if (host.pattern === 'search' && host.filters) return renderFilterChips(host);
  if (host.pattern === 'tags') return renderTagChips(host);
  if (host.pattern === 'currency' && values.amount)
    return html`<output>${host.formatted(Number(values.amount))}</output>`;
  if (host.pattern === 'date' && values.picker)
    return html`<output
      >${host.formatted(new Date(`${values.picker}T12:00:00Z`))}</output
    >`;
  if (host.unit && values.value)
    return html`<output>${host.formatted(Number(values.value))}</output>`;
  return nothing;
}

function renderPasswordMeter(host: Host, values: Row) {
  const rules = host.rules ?? defaultRules;
  const value = values.password ?? '';
  const passed = rules.filter((rule: Row) => rule.test(value));
  return html`<meter
      min="0"
      max=${rules.length}
      low=${rules.length / 2}
      optimum=${rules.length}
      value=${passed.length}
      aria-label=${host.text('inputGroupStrength', {
        score: passed.length,
        max: rules.length,
      })}
    ></meter>
    <ul>
      ${rules.map(
        (rule: Row) =>
          html`<li data-rule=${rule.id}>
            ${passed.includes(rule) ? '✓' : '✗'} ${rule.label}
          </li>`,
      )}
    </ul>`;
}

function renderFilterChips(host: Host) {
  return html`<div part="chips">
    ${host.filters.map(
      (filter: Row) =>
        html`<button
          type="button"
          part="chip"
          data-filter=${filter}
          aria-pressed=${host.activeFilters.includes(filter)}
          @click=${() => {
            host.activeFilters = host.activeFilters.includes(filter)
              ? host.activeFilters.filter((f: Row) => f !== filter)
              : [...host.activeFilters, filter];
            host.fire('change', host.detail('query', 'user'));
          }}
        >
          ${filter}
        </button>`,
    )}
  </div>`;
}

function renderTagChips(host: Host) {
  return html`<div part="chips">
    ${host.tags.map(
      (tag: string, i: number) =>
        html`<button
          type="button"
          part="chip"
          aria-label=${host.text('inputGroupRemove', { name: tag })}
          ?disabled=${host.disabled || host.readOnly}
          @click=${() => host.removeTag(i)}
        >
          ${tag} ✕
        </button>`,
    )}
    ${
      host.tags.length
        ? nothing
        : html`<slot name="empty"
            >${host.emptyContent || host.text('inputGroupEmpty')}</slot
          >`
    }
  </div>`;
}
