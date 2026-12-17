import { html, nothing } from 'lit';
import { readText, splitMatch, type WarListBoxEntry } from './list-box-model.js';
import type { ListBoxHost } from './list-box-host.js';
import type { WarListBox } from './war-list-box.js';

/** Executes renderText for WarListBox. */
export function renderText(host: ListBoxHost, entry: WarListBoxEntry) {
  const query = host.query || host.highlight;
  const parts = splitMatch(entry.text, query, host.matching);
  const text = parts
    ? html`${parts[0]}<mark part="match">${parts[1]}</mark>${parts[2]}`
    : entry.text;
  return host.bidi === 'off' ? text : html`<bdi>${text}</bdi>`;
}

/** Executes renderBody for WarListBox. */
export function renderBody(host: ListBoxHost, entry: WarListBoxEntry, selected: boolean) {
  const item = entry.item;
  const template = host.itemTemplate ?? host.lazyTemplate;
  if (template) {
    try {
      return template(item, {
        selected,
        active: host.activeValue === entry.value,
      });
    } catch (error) {
      host.fail(error);
      return entry.text;
    }
  }
  if (host.editing === entry.value)
    return html`<input
      class="editor"
      aria-label=${host.text('listBoxEdit', { name: entry.text })}
      .value=${entry.text}
      @click=${(e: Event) => e.stopPropagation()}
      @keydown=${(e: KeyboardEvent) => {
        e.stopPropagation();
        if (e.key === 'Enter')
          host.endEdit((e.target as HTMLInputElement).value);
        if (e.key === 'Escape') host.endEdit(null);
      }}
      @blur=${(e: Event) =>
        host.endEdit((e.target as HTMLInputElement).value)}
    />`;
  const preset = host.preset;
  const avatar = readText(item, host.avatarField);
  const color = readText(item, host.colorField);
  const description =
    preset === 'diff' && item['before'] !== undefined
      ? `${readText(item, 'before')}${item['after'] === undefined ? '' : ` → ${readText(item, 'after')}`}`
      : preset === 'locales'
        ? readText(item, 'native')
        : readText(item, 'description');
  let meta: unknown = item['meta'] ?? item['shortcut'];
  if (item['amount'] !== undefined) meta = item['amount'];
  if (item['date'] !== undefined) meta = new Date(item['date'] as string);
  if (preset === 'slots' && item['start'])
    meta = new Intl.DateTimeFormat(host.language, {
      hour: 'numeric',
      minute: '2-digit',
      timeZone: host.timeZone || undefined,
      timeZoneName: 'short',
    }).format(new Date(item['start'] as string));
  const rank =
    preset === 'ranking'
      ? host.digits(
          host.entries.findIndex((e) => e.value === entry.value) + 1,
        )
      : '';
  return html`
    ${rank ? html`<span class="box">${rank}</span>` : nothing}
    ${
      preset === 'checklist'
        ? html`<span class="box" aria-hidden="true"
            >${item['checked'] ? '☑' : '☐'}</span
          >`
        : nothing
    }
    ${
      preset === 'people'
        ? /^(data:|https?:|\/)/.test(avatar)
          ? html`<img class="avatar" src=${avatar} alt="" />`
          : html`<span class="avatar" aria-hidden="true"
              >${
                avatar ||
                entry.text
                  .split(/\s+/)
                  .map((w) => w[0])
                  .slice(0, 2)
                  .join('')
              }</span
            >`
        : nothing
    }
    ${
      preset === 'swatches'
        ? html`<span
            class="swatch"
            style=${`--swatch:${color}`}
            aria-hidden="true"
          ></span>`
        : nothing
    }
    ${
      preset === 'files'
        ? html`<span class="box" aria-hidden="true"
            >${item['folder'] ? '📁' : '📄'}</span
          >`
        : item.icon
          ? html`<span class="box" aria-hidden="true">${item.icon}</span>`
          : nothing
    }
    <span class="main">
      <span class="text" part="text">${host.renderText(entry)}</span>
      ${
        description
          ? html`<span class="description" part="description"
              >${description}</span
            >`
          : nothing
      }
      ${
        item.disabled && item.disabledReason
          ? html`<span class="description">${item.disabledReason}</span>`
          : nothing
      }
    </span>
    ${
      meta !== undefined
        ? html`<span class="meta" part="meta">${host.format(meta)}</span>`
        : nothing
    }
    ${
      preset === 'settings'
        ? html`<span class="meta" aria-hidden="true"
            >${
              item['checked']
                ? host.text('listBoxOn')
                : host.text('listBoxOff')
            }</span
          >`
        : nothing
    }
    ${
      preset === 'activity' && !item['read']
        ? html`<span class="box" title=${host.text('listBoxUnread')}>●</span>`
        : nothing
    }
    ${
      preset === 'diff' && item['change']
        ? html`<span class="meta"
            >${host.text(
              item['change'] === 'added'
                ? 'listBoxDiffAdded'
                : item['change'] === 'removed'
                  ? 'listBoxDiffRemoved'
                  : 'listBoxDiffChanged',
            )}</span
          >`
        : nothing
    }
    ${
      entry.childValues.length
        ? html`<span class="box" aria-hidden="true"
            >${host.expandedKeys?.includes(entry.value) ? '▾' : '▸'}</span
          >`
        : nothing
    }
  `;
}
