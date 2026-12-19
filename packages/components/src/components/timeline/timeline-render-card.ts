import { html, nothing } from 'lit';
import { criticalPath as criticalPathOf, findConflicts, type WarTimelineItem } from './timeline-core.js';
import type { TimelineHost } from './timeline-host.js';
import type { WarTimeline } from './war-timeline.js';

/** Executes drawLinks for WarTimeline. */
export function drawLinks(host: TimelineHost): void {
  const svgNode = host.renderRoot.querySelector('[part~="links"]');
  if (!svgNode) return;
  const base = svgNode.getBoundingClientRect();
  const critical = host.criticalPath
    ? criticalPathOf(host.visible(), host.links ?? [])
    : [];
  const paths: string[] = [];
  for (const link of host.links ?? []) {
    const a = host.eventNode(link.from);
    const b = host.eventNode(link.to);
    if (a?.dataset['id'] !== link.from || b?.dataset['id'] !== link.to)
      continue;
    const ra = a.getBoundingClientRect();
    const rb = b.getBoundingClientRect();
    const x1 = (link.type === 'start-start' ? ra.left : ra.right) - base.left;
    const x2 =
      (link.type === 'finish-finish' ? rb.right : rb.left) - base.left;
    const y1 = ra.top + ra.height / 2 - base.top;
    const y2 = rb.top + rb.height / 2 - base.top;
    const hot = critical.includes(link.from) && critical.includes(link.to);
    paths.push(
      `<path ${hot ? 'data-critical' : ''} d="M ${x1} ${y1} H ${x1 + 10} V ${y2} H ${x2}" marker-end="url(#${host.uid}-arrow)"/>`,
    );
  }
  svgNode.querySelector('g')!.innerHTML = paths.join('');
}

/** Executes card for WarTimeline. */
export function card(host: TimelineHost, item: WarTimelineItem, flags: string[]) {
  const t = host.text;
  const e = item.source;
  const selected = host.selectedIds.has(item.id);
  const expanded = host.opened === item.id;
  const rich = !host.scaled;
  const color =
    e.color ??
    host.typeStyles?.[e.type ?? '']?.color ??
    (host.palette && e.type
      ? host.palette[host.typeIndex(e.type) % host.palette.length]
      : undefined) ??
    (host.colorScale ? host.colorScale(e) : undefined);
  const label = [
    item.title,
    host.when(item),
    e.type ?? '',
    e.approximate ? t.approximate : '',
    e.uncertain ? t.uncertain : '',
    e.milestone ? t.milestone : '',
    e.deadline ? t.deadline : '',
    flags.includes('overdue') ? t.overdue : '',
    flags.includes('conflict') ? t.conflict : '',
    e.progress !== undefined
      ? `${t.progress} ${host.number(e.progress / 100, { style: 'percent' })}`
      : '',
  ]
    .filter(Boolean)
    .join(', ');
  const body =
    host.template?.(e, item) ??
    html`<span part="title">${host.iso(item.title)}</span> ${
        rich
          ? html`<div part="time">${host.when(item)}</div>
              ${e.milestone ? html`<span part="badge">${t.milestone}</span>` : nothing}
              ${e.deadline ? html`<span part="badge">${t.deadline}</span>` : nothing}
              ${
                e.type && host.showTypes
                  ? html`<span part="badge"
                      >${host.typeStyles?.[e.type]?.label ?? e.type}</span
                    >`
                  : nothing
              }
              ${
                e.description && (!host.collapsible || expanded)
                  ? html`<div part="description">
                      ${host.iso(e.description)}
                    </div>`
                  : nothing
              }
              ${e.amount !== undefined ? html`<div part="amount">${host.amount(e.amount)}</div>` : nothing}
              ${
                e.meta && (!host.collapsible || expanded)
                  ? html`<dl part="meta">
                      ${Object.entries(e.meta).map(
                        ([key, value]) =>
                          html`<div>
                            <dt>${key}</dt>
                            <dd>
                              ${typeof value === 'number' ? host.number(value) : value}
                            </dd>
                          </div>`,
                      )}
                    </dl>`
                  : nothing
              }
              ${
                host.collapsible
                  ? html`<small>${expanded ? t.less : t.more}</small>`
                  : nothing
              }`
          : nothing
      }
      ${
        e.progress === undefined
          ? nothing
          : rich
            ? html`<progress
                max="100"
                value=${e.progress}
                aria-label=${t.progress}
              ></progress>`
            : html`<span
                part="bar"
                data-css="inline-size:${e.progress}%"
              ></span>`
      }`;
  return {
    color,
    node: html`<div
      part="event"
      role="button"
      data-id=${item.id}
      data-testid="timeline-event"
      data-state=${flags.join(' ')}
      tabindex=${host.embedded ? nothing : host.active === item.id ? '0' : '-1'}
      aria-pressed=${selected ? 'true' : 'false'}
      aria-expanded=${host.collapsible ? String(expanded) : nothing}
      aria-label=${label}
      title=${host.tooltip ? label : nothing}
      data-css=${color ? `--_color:${color}` : ''}
      @click=${(event: MouseEvent) => {
        if (host.embedded) return;
        host.active = item.id;
        host.select(item.id, {
          toggle: event.shiftKey || event.ctrlKey || event.metaKey,
        });
        host.open(item.id);
      }}
      @dblclick=${() => {
        if (host.editable) host.editing = item.id;
      }}
      @contextmenu=${(event: Event) => {
        if (!host.contextMenu) return;
        event.preventDefault();
        host.menu = item.id;
      }}
      @pointerenter=${() => {
        if (host.detail === 'tooltip') host.hovered = item.id;
      }}
      @pointerleave=${() => (host.hovered = '')}
      @focus=${() => {
        host.active = item.id;
        if (host.detail === 'tooltip') host.hovered = item.id;
      }}
      @blur=${() => (host.hovered = '')}
    >
      ${body}
      ${
        host.resizable && host.scaled && item.end !== undefined
          ? html`<span part="handle" aria-hidden="true"></span>`
          : nothing
      }
    </div>`,
  };
}

/** Executes typeIndex for WarTimeline. */
export function typeIndex(host: TimelineHost, type: string): number {
  if (!host.typeList.includes(type)) host.typeList.push(type);
  return host.typeList.indexOf(type);
}

/** Executes flags for WarTimeline. */
export function flags(host: TimelineHost, items: WarTimelineItem[]) {
  const conflicts = host.conflicts ? findConflicts(items) : new Set<string>();
  const critical = host.criticalPath
    ? criticalPathOf(items, host.links ?? [])
    : [];
  return (item: WarTimelineItem): string[] => {
    const e = item.source;
    return [
      conflicts.has(item.id) ? 'conflict' : '',
      critical.includes(item.id) ? 'critical' : '',
      e.uncertain ? 'uncertain' : '',
      e.approximate ? 'approximate' : '',
      e.milestone ? 'milestone' : '',
      e.deadline && item.start < host.time && (e.progress ?? 0) < 100
        ? 'overdue'
        : '',
      host.highlight && !host.highlight(e) ? 'dimmed' : '',
      host.selectedIds.has(item.id) ? 'selected' : '',
    ].filter(Boolean);
  };
}

/** Executes actions for WarTimeline. */
export function actions(host: TimelineHost, item: WarTimelineItem) {
  const e = item.source;
  return html`${
    e.actions?.length
      ? html`<div part="actions">
          ${e.actions.map((action) =>
            action.href && /^(https?:|mailto:|#|\/)/.test(action.href)
              ? html`<a href=${action.href} rel="noopener"
                  >${action.label}</a
                >`
              : html`<button
                  type="button"
                  @click=${() => host.record('action', { id: item.id, action: action.id })}
                >
                  ${action.label}
                </button>`,
          )}
        </div>`
      : nothing
  }
  ${
    host.editing === item.id
      ? html`<form
          part="actions"
          @submit=${(event: Event) => {
            event.preventDefault();
            const input = (event.target as HTMLFormElement).querySelector(
              'input',
            )!;
            host.updateEvent(item.id, { [host.titleField]: input.value });
            host.editing = '';
          }}
        >
          <input
            aria-label=${host.text.title}
            .value=${item.title}
            @keydown=${(ev: KeyboardEvent) => ev.key === 'Escape' && (host.editing = '')}
          />
          <button type="submit">${host.text.edit}</button>
        </form>`
      : nothing
  }
  ${
    (host.editable || host.deletable) &&
    host.value === item.id &&
    !host.scaled
      ? html`<div part="actions">
          ${host.editable ? html`<button type="button" @click=${() => (host.editing = item.id)}>${host.text.edit}</button>` : nothing}
          ${host.deletable ? html`<button type="button" @click=${() => host.removeEvent(item.id)}>${host.text.remove}</button>` : nothing}
        </div>`
      : nothing
  }
  ${
    host.commentable && host.value === item.id
      ? html`<div part="comments">
          ${(e.comments ?? []).map((c) => html`<div><strong>${c.author}</strong> ${c.text}</div>`)}
          <form
            part="actions"
            @submit=${(event: Event) => {
              event.preventDefault();
              const input = (event.target as HTMLFormElement).querySelector(
                'input',
              )!;
              if (!input.value.trim()) return;
              const comment = {
                author: host.author,
                text: input.value.trim(),
              };
              host.updateEvent(item.id, {
                comments: [...(e.comments ?? []), comment],
              });
              host.record('comment', { id: item.id, comment });
              input.value = '';
            }}
          >
            <input aria-label=${host.text.comment} />
            <button type="submit">${host.text.addComment}</button>
          </form>
        </div>`
      : nothing
  }`;
}
