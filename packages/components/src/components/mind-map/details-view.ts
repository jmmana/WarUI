/** The fields of the details panel; each change is one undo step. */
import { html, nothing } from 'lit';
import { keyed } from 'lit/directives/keyed.js';
import { live } from 'lit/directives/live.js';
import { findTopic, getSafeLink } from '@warlockcode/warui-core/mind-map/tree';
import type {
  WarMindMapTopic,
  WarMindMapTopicPatch,
} from '@warlockcode/warui-core/mind-map/types';
import type { MindMapBase } from './mind-map-base.js';
import { focusItem } from './view-actions.js';

/** The theme colours a topic can take; the empty one follows its branch. */
const COLORS = [
  '',
  'primary',
  'success',
  'warning',
  'danger',
  'info',
  'secondary',
];

/** Applies a change; a canceled one puts the field back. */
function updateTopic(
  host: MindMapBase,
  id: string,
  patch: WarMindMapTopicPatch,
): void {
  host.edit((editing) => {
    editing.update(id, patch);
    host.requestUpdate();
  });
}

/** Only web and mail addresses are accepted. */
function handleLink(host: MindMapBase, id: string, event: Event): void {
  const text = (event.target as HTMLInputElement).value.trim();
  const isBad = Boolean(text) && !getSafeLink(text);
  host.ui.badLinkId = isBad ? id : '';
  if (!isBad) updateTopic(host, id, { link: text });
}

/** Closes the panel, keeping what was typed, and returns to the topic. */
function closePanel(host: MindMapBase, id: string): void {
  (host.shadowRoot!.activeElement as HTMLElement | null)?.blur();
  host.ui.isPanelOpen = false;
  host.ui.badLinkId = '';
  void host.updateComplete.then(() => focusItem(host, id));
}

function renderColors(host: MindMapBase, topic: WarMindMapTopic) {
  const t = host.getText;
  return html`<fieldset>
    <legend>${t('mindMapColor')}</legend>
    ${COLORS.map((intent, index) => {
      const value = intent && `var(--war-color-${intent})`;
      const label = intent
        ? t('mindMapColorOption', { number: index })
        : t('mindMapColorAuto');
      return html`<label class="swatch" title=${label}>
        <input
          type="radio"
          name="color"
          aria-label=${label}
          .checked=${live((topic.color ?? '') === value)}
          @change=${() => updateTopic(host, topic.id, { color: value })}
        />
        <span style=${value ? `background: ${value}` : nothing}></span>
      </label>`;
    })}
  </fieldset>`;
}

/** The link field with its message. */
function renderLink(host: MindMapBase, topic: WarMindMapTopic) {
  const isBad = host.ui.badLinkId === topic.id;
  return html`<label>
      ${host.getText('mindMapLink')}
      <input
        class="link"
        type="url"
        dir="ltr"
        placeholder="https://"
        aria-invalid=${isBad}
        aria-describedby=${isBad ? 'link-error' : nothing}
        .value=${live(isBad ? (topic.link ?? '') : (getSafeLink(topic.link) ?? ''))}
        @change=${(event: Event) => handleLink(host, topic.id, event)}
      />
    </label>
    ${
      isBad
        ? html`<p class="error" id="link-error" role="alert">
            ${host.getText('mindMapLinkInvalid')}
          </p>`
        : nothing
    }`;
}

/** A text field of the panel that writes one property when it is left. */
const getText = (event: Event): string =>
  (event.target as HTMLInputElement).value.trim();

function renderFields(host: MindMapBase, topic: WarMindMapTopic) {
  const t = host.getText;
  return html`<label>
      ${t('mindMapNote')}
      <textarea
        rows="4"
        dir="auto"
        .value=${live(topic.note ?? '')}
        @change=${(event: Event) => updateTopic(host, topic.id, { note: getText(event) })}
      ></textarea>
    </label>
    ${renderLink(host, topic)}
    <label>
      ${t('mindMapIcon')}
      <input
        class="icon-field"
        maxlength="8"
        .value=${live(topic.icon ?? '')}
        @change=${(event: Event) => updateTopic(host, topic.id, { icon: getText(event) })}
      />
    </label>
    ${renderColors(host, topic)}`;
}

/** The panel of the selected topic. */
export function renderDetails(host: MindMapBase) {
  const [id] = host.selectedIds;
  const topic = id ? findTopic(host.root, id)?.topic : undefined;
  if (!topic) return nothing;
  const t = host.getText;
  // Keyed, so that typing never carries over to another topic.
  return keyed(
    topic.id,
    html`<div
      class="details"
      part="details"
      role="group"
      aria-label=${`${t('mindMapDetails')}: ${host.getName(topic)}`}
      @keydown=${(event: KeyboardEvent) => {
        if (event.key === 'Escape') closePanel(host, topic.id);
      }}
    >
      <div class="details-head">
        <strong dir="auto">${host.getName(topic)}</strong>
        <button
          type="button"
          aria-label=${t('mindMapDetailsClose')}
          title=${t('mindMapDetailsClose')}
          @click=${() => closePanel(host, topic.id)}
        >
          ×
        </button>
      </div>
      ${renderFields(host, topic)}
    </div>`,
  );
}
