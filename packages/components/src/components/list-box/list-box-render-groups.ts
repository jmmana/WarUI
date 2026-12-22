import { html, nothing } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import type { ListBoxHost } from './list-box-host.js';
import type { WarListBoxEntry } from './list-box-model.js';

/** Renders the rows under a collapsible heading per group. */
export function renderGroupedRows(
  host: ListBoxHost,
  shown: WarListBoxEntry[],
  row: (entry: WarListBoxEntry) => unknown,
): unknown {
  const groups = new Map<string, WarListBoxEntry[]>();
  for (const entry of shown) {
    const name = host.groupOf(entry);
    groups.set(name, [...(groups.get(name) ?? []), entry]);
  }
  return repeat(
    [...groups],
    ([name]) => name,
    ([name, entries], index) =>
      html`<li role="presentation">
        ${
          name
            ? html`<div
                class="group"
                part="group"
                id=${`${host.uid}-g${index}`}
                aria-hidden="true"
                @click=${() => host.toggleGroup(name)}
              >
                ${host.collapsed.has(name) ? '▸' : '▾'}
                ${
                  host.groupTemplate
                    ? host.groupTemplate(name, entries.length)
                    : name
                }
              </div>`
            : nothing
        }
        <ul
          role="group"
          aria-label=${name || nothing}
          style="list-style:none;margin:0;padding:0"
        >
          ${
            host.collapsed.has(name)
              ? nothing
              : repeat(entries, (e) => e.value, row)
          }
        </ul>
      </li>`,
  );
}
