/** versions: moved out of the core, loaded when it is used. */
/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-return */
import { css, html, nothing, type TemplateResult } from 'lit';
import type { WarTextAreaDiffChunk, WarTextAreaVersion } from '../text-area-collaboration-helpers.js';

export const styles = css`
  .versions-list {
    display: flex;
    flex-direction: column;
    gap: var(--war-space-2xs, 0.25rem);
    max-block-size: 9rem;
    overflow-y: auto;
  }

  .version-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--war-space-xs, 0.25rem);
    padding: var(--war-space-2xs, 0.25rem) var(--war-space-xs, 0.4rem);
    border: 1px solid var(--war-color-border-subtle);
    border-radius: var(--war-radius-sm, 0.25rem);
    background: var(--war-color-surface);
  }
`;

/** The component instance; its private members are read here. */
 
type Host = HTMLElement & Record<string, any>;

export function renderVersionsPanel(h: Host) {
  if (!h.versionsOpen) return nothing;
  const selectedId =
    h.selectedVersionId ?? h.versions.at(-1)?.id ?? undefined;
  const activeDiff =
    selectedId !== undefined ? h.diff(selectedId, h.value) : undefined;
  return html`<div
    part="versions-panel"
    class="panel-section"
    role="region"
    aria-label=${h.t('textAreaVersionsLabel')}
  >
    <div class="panel-header">
      <span>${h.t('textAreaVersionsLabel')}</span>
      <span class="draft-bar-actions">
        ${renderToolBtn(h)}
        <button
          type="button"
          class="tool-btn"
          aria-label=${h.t('textAreaVersionsClose')}
          @click=${() => h.closeVersions()}
        >
          ×
        </button>
      </span>
    </div>
    ${renderVersionsList(h)}
    ${renderDiffView(h, activeDiff)}
  </div>`;
}

/** Render the tool btn section. */
function renderToolBtn(h: Host): TemplateResult<1> | typeof nothing {
  return !h.disabled && !h.readOnly
          ? html`<button
              type="button"
              class="tool-btn"
              @click=${() => h.saveVersion()}
            >
              ${h.t('textAreaVersionsSave')}
            </button>`
          : nothing;
}

/** Render the versions list section. */
function renderVersionsList(h: Host): TemplateResult<1> {
  return h.versions.length === 0
      ? html`<p class="option-meta">${h.t('textAreaVersionsEmpty')}</p>`
      : html`<div part="versions-list" class="versions-list" role="list">
          ${h.versions.map((ver: WarTextAreaVersion) => {
            const timeStr =
              h.formatDateValue(
                ver.timestamp,
                h.dateFormat ?? {
                  hour: 'numeric',
                  minute: '2-digit',
                  second: '2-digit',
                },
              ) ?? String(ver.timestamp);
            return html`<div class="version-row" role="listitem">
              <span>${ver.label || timeStr}</span>
              <span class="draft-bar-actions">
                <button
                  type="button"
                  class="tool-btn"
                  @click=${() => {
                    h.selectedVersionId = ver.id;
                  }}
                >
                  ${h.t('textAreaVersionsCompare')}
                </button>
                ${!h.disabled && !h.readOnly
                  ? html`<button
                      type="button"
                      class="tool-btn"
                      @click=${() => h.restoreVersion(ver.id)}
                    >
                      ${h.t('textAreaVersionsRestore')}
                    </button>`
                  : nothing}
              </span>
            </div>`;
          })}
        </div>`;
}

/** Render the diff view section. */
function renderDiffView(h: Host, activeDiff: any): TemplateResult<1> | typeof nothing {
  return activeDiff
      ? html`<div
          part="diff-view"
          class="diff-view"
          aria-label=${activeDiff.summary}
        >
          <div part="diff-summary" class="option-meta">
            ${activeDiff.summary}
          </div>
          <div>
            ${activeDiff.chunks.map((chunk: WarTextAreaDiffChunk) =>
              chunk.kind === 'insert'
                ? html`<ins
                    aria-label=${h.t('textAreaDiffAddedLabel', {
                      text: chunk.text,
                    })}
                    >${chunk.text}</ins
                  >`
                : chunk.kind === 'delete'
                  ? html`<del
                      aria-label=${h.t('textAreaDiffRemovedLabel', {
                        text: chunk.text,
                      })}
                      >${chunk.text}</del
                    >`
                  : html`<span>${chunk.text}</span>`,
            )}
          </div>
        </div>`
      : nothing;
}

