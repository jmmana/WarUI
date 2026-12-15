/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-return */
import { html, nothing } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';

type Host = Record<string, any>;
type Row = Record<string, any>;
export function render(host: Host, 
    results: any, 
    active: any) {
  const query = host.typed ? host.inputValue.trim().toLowerCase() : '';
  return results.map((option: Row) => {
    const row = host.treeByOption.get(option.id);
    if (!row) return nothing;
    const siblings = row.node.parent?.children ?? host.tree?.nodes ?? [];
    const isActive = active?.id === option.id;
    const state = host.multiple ? host.checkState(row) : 'none';
    const label = row.node.label;
    const at = query ? label.toLowerCase().indexOf(query) : -1;
    return html`<div
      part=${`option${isActive ? ' option-active' : ''}${row.matched ? ' option-matched' : ''}`}
      role="treeitem"
      id=${host.optionDomId(option)}
      aria-level=${row.depth + 1}
      aria-setsize=${siblings.length}
      aria-posinset=${siblings.indexOf(row.node) + 1}
      aria-expanded=${row.hasChildren ? String(row.expanded) : nothing}
      aria-selected=${host.multiple ? nothing : String(host.isSelected(option))}
      aria-checked=${host.multiple && host.checkboxes ? (state === 'some' ? 'mixed' : String(state === 'all')) : nothing}
      aria-disabled=${option.disabled ? 'true' : nothing}
      style=${styleMap({
        paddingInlineStart: `${row.depth * host.indentSize}px`,
      })}
      @mousedown=${(e: Event) => e.preventDefault()}
      @click=${() => host.choose(option)}
      @mousemove=${() => {
        if (!isActive && !option.disabled) {
          host.tracker.setActiveIndex(results.indexOf(option));
          host.requestUpdate();
        }
      }}
    >
      <span
        part="tree-toggle"
        aria-hidden="true"
        @click=${(e: Event) => {
          e.stopPropagation();
          if (row.hasChildren) host.toggleNode(row);
        }}
        >${row.hasChildren ? (row.loading ? '…' : row.expanded ? '▾' : '▸') : ''}</span
      >${
        host.multiple && host.checkboxes
          ? html`<span part="checkbox" aria-hidden="true"
              >${state === 'all' ? '☑' : state === 'some' ? '▣' : '☐'}</span
            >`
          : nothing
      }${
        at >= 0
          ? html`${label.slice(0, at)}<mark part="match"
                >${label.slice(at, at + query.length)}</mark
              >${label.slice(at + query.length)}`
          : label
      }
    </div>`;
  });
}
