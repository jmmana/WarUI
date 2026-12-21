import { html, nothing } from 'lit';
import { readText, splitMatch, type WarListBoxEntry, type WarListBoxItem } from './list-box-model.js';
import type { ListBoxHost } from './list-box-host.js';

/** Executes renderText for WarListBox. */
export function renderText(host: ListBoxHost, entry: WarListBoxEntry) {
  const query = host.query || host.highlight;
  const parts = splitMatch(entry.text, query, host.matching);
  const text = parts
    ? html`${parts[0]}<mark part="match">${parts[1]}</mark>${parts[2]}`
    : entry.text;
  return host.bidi === 'off' ? text : html`<bdi>${text}</bdi>`;
}

/** Renders the inline editor of an entry being edited. */
function renderEditor(host: ListBoxHost, entry: WarListBoxEntry) {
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
}

/** Computes the description line of an entry for the active preset. */
function computeDescription(item: WarListBoxItem, preset: string): string {
  return preset === 'diff' && item['before'] !== undefined
    ? `${readText(item, 'before')}${item['after'] === undefined ? '' : ` → ${readText(item, 'after')}`}`
    : preset === 'locales'
      ? readText(item, 'native')
      : readText(item, 'description');
}

/** Computes the meta value of an entry: amount, date, slot start time or meta text. */
function computeMeta(host: ListBoxHost, item: WarListBoxItem, preset: string): unknown {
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
  return meta;
}

/** Renders the avatar image, or the initials of the entry when there is no image. */
function renderAvatar(entry: WarListBoxEntry, avatar: string) {
  return /^(data:|https?:|\/)/.test(avatar)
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
      >`;
}

/** Renders the rank, check box, avatar, swatch and icon before the text. */
function renderLeading(host: ListBoxHost, entry: WarListBoxEntry, preset: string) {
  const item = entry.item;
  const avatar = readText(item, host.avatarField);
  const color = readText(item, host.colorField);
  const rank =
    preset === 'ranking'
      ? host.digits(host.entries.findIndex((e) => e.value === entry.value) + 1)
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
    ${preset === 'people' ? renderAvatar(entry, avatar) : nothing}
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
  `;
}

/** Renders the meta, setting state, unread dot, diff label and expander after the text. */
function renderTrailing(host: ListBoxHost, entry: WarListBoxEntry, preset: string, meta: unknown) {
  const item = entry.item;
  return html`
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
  if (host.editing === entry.value) return renderEditor(host, entry);
  const preset = host.preset;
  const description = computeDescription(item, preset);
  return html`
    ${renderLeading(host, entry, preset)}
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
    ${renderTrailing(host, entry, preset, computeMeta(host, item, preset))}
  `;
}
