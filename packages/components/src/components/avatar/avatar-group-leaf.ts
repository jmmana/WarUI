import { type CSSResultGroup, css, html, nothing } from 'lit';
import { WarElement } from '../../base/war-element.js';
import { reducedMotion } from '../../base/styles.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { styleMap } from 'lit/directives/style-map.js';
import { defineWarElement } from '../../base/registration.js';
import { MAX_COUNTER } from './avatar-group-base-properties.js';
import { AvatarGroupBehaviorBase } from './avatar-group-base-behavior.js';
import { WarAvatar } from './war-avatar.js';
import { en } from '@warlockcode/warui-core/i18n/messages/avatar';
import { lookupMessage, registerMessages } from '../../base/messages.js';
import { LocaleController } from '../../controllers/locale-controller.js';

registerMessages('avatar', 'en', en);


/**
 * Lays out `war-avatar` children as an overlapping stack, a row, a grid or a
 * vertical list, with an overflow counter, an add button and selection.
 * @tag war-avatar-group
 * @attr {string} label - Accessible name of the group (for example `Project members`).
 * @attr {WarAvatarGroupLayout} layout - `stack | row | grid | list`; invalid values fall back to `stack`.
 * @attr {number} overlap - Overlap of neighbouring avatars in a stack, as a percentage of the avatar size (0 to 80, default 25). The last avatar is on top.
 * @attr {WarAvatarGroupSpacing} spacing - Gap in `row`, `grid` and `list` layouts: `none | xs | sm | md | lg` (default `sm`).
 * @attr {boolean} wrap - Let a `row` wrap onto several lines.
 * @attr {WarAvatarSize} size - Size given to every avatar: `xs | sm | md | lg | xl` (default `md`).
 * @attr {number} max - Show only the first N avatars plus a `+N` counter; invalid or 0 means no limit.
 * @attr {string} overflow-label - Accessible name of the counter; `{count}` is replaced by the hidden count (default `{count} more`).
 * @attr {boolean} add-button - Show a plus button after the avatars.
 * @attr {string} add-label - Accessible name of the add button (default `Add person`).
 * @attr {number} capacity - Largest number of avatars; the add button is disabled when it is reached. 0 means no limit.
 * @attr {WarAvatarGroupSelectionMode} selection-mode - `none | single | multiple`; avatars become selectable. Invalid values fall back to `none`.
 * @attr {number} max-selected - Largest selection in `multiple` mode; invalid or 0 means no limit.
 * @attr {boolean} disabled - Disable every avatar and the add button.
 * @prop {WarAvatarGroupItem[]} items - Optional data source used to generate and efficiently update avatar children.
 * @prop {WarAvatarGroupFields} fields - Names of the data fields mapped to each avatar; defaults to `name`, `id`, `src`, `status`, and `subtitle`.
 * @slot - `war-avatar` elements, in display order.
 * @fires {CustomEvent<{count:number,names:string[],values:string[]}>} war-overflow - The overflow counter was activated.
 * @fires {CustomEvent<{}>} war-add - The add button was activated.
 * @fires {CustomEvent<{value:string[],mode:string}>} war-selection-change - The selection changed through user input.
 * @csspart base - The list container.
 * @csspart overflow - The `+N` counter button.
 * @csspart add - The add button.
 * @cssprop --war-avatar-group-overlap - Overlap factor (set from `overlap`).
 */
export class WarAvatarGroup extends AvatarGroupBehaviorBase {
  readonly #language = new LocaleController(this);

  /** Reads the label in the host language unless the app changed the default. */
  private getDefaultLabel(label: string, key: string): string {
    const language = this.#language.locale;
    return label === en[key as 'avatarGroupAdd' | 'avatarGroupMore']
      ? lookupMessage(key, language, { count: '{count}' })
      : label;
  }

  static development = false;


  static override styles: CSSResultGroup = [
    WarElement.styles,
    reducedMotion,
    css`
      :host {
        display: block;
        --war-avatar-size: 2.5rem;
      }
      :host([layout='stack']) {
        display: inline-block;
      }
      :host([hidden]) {
        display: none;
      }
      :host([size='xs']) {
        --war-avatar-size: 1.5rem;
      }
      :host([size='sm']) {
        --war-avatar-size: 2rem;
      }
      :host([size='lg']) {
        --war-avatar-size: 3.5rem;
      }
      :host([size='xl']) {
        --war-avatar-size: 4.5rem;
      }
      [part='base'] {
        display: flex;
        align-items: center;
        min-inline-size: 0;
        margin: 0;
        padding: 0;
        --war-avatar-group-gap: var(--war-space-sm);
      }
      :host([spacing='none']) [part='base'] {
        --war-avatar-group-gap: 0;
      }
      :host([spacing='xs']) [part='base'] {
        --war-avatar-group-gap: var(--war-space-xs);
      }
      :host([spacing='md']) [part='base'] {
        --war-avatar-group-gap: var(--war-space-md);
      }
      :host([spacing='lg']) [part='base'] {
        --war-avatar-group-gap: var(--war-space-lg);
      }
      :host([layout='row']) [part='base'],
      :host([layout='grid']) [part='base'],
      :host([layout='list']) [part='base'] {
        gap: var(--war-avatar-group-gap);
      }
      :host([layout='row'][wrap]) [part='base'] {
        flex-wrap: wrap;
      }
      :host([layout='grid']) [part='base'] {
        display: grid;
        grid-template-columns: repeat(
          auto-fill,
          minmax(var(--war-avatar-size), max-content)
        );
        align-items: start;
      }
      :host([layout='list']) [part='base'] {
        flex-direction: column;
        align-items: flex-start;
      }
      ::slotted([data-war-overflow]) {
        display: none !important;
      }
      :host([layout='stack']) ::slotted(*) {
        border-radius: var(--war-radius-full);
        box-shadow: 0 0 0 2px var(--war-color-surface);
      }
      :host([layout='stack']) ::slotted(:not([data-war-first])),
      :host([layout='stack']) .extra {
        margin-inline-start: calc(
          var(--war-avatar-size) * var(--war-avatar-group-overlap) * -1
        );
      }
      :host([layout='stack']) .extra {
        box-shadow: 0 0 0 2px var(--war-color-surface);
      }
      .extra {
        display: flex;
        position: relative;
        flex: none;
        border-radius: var(--war-radius-full);
      }
      [part='overflow'],
      [part='add'] {
        inline-size: var(--war-avatar-size);
        block-size: var(--war-avatar-size);
        padding: 0;
        border: var(--war-border-width) solid var(--war-color-border);
        border-radius: var(--war-radius-full);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        font: inherit;
        font-size: calc(var(--war-avatar-size) * 0.34);
        font-weight: var(--war-font-weight-semibold);
        line-height: 1;
        cursor: pointer;
      }
      @media (hover: hover) {
        [part='overflow']:not([aria-disabled='true']):hover,
        [part='add']:not([aria-disabled='true']):hover {
          background: color-mix(
            in srgb,
            currentColor 12%,
            var(--war-color-surface)
          );
        }
      }
      [part='add'] {
        border-style: dashed;
      }
      [aria-disabled='true'] {
        cursor: not-allowed;
        opacity: 0.5;
      }
      @media (forced-colors: active) {
        [part='overflow'],
        [part='add'] {
          border-color: ButtonText;
        }
        [aria-disabled='true'] {
          color: GrayText;
          border-color: GrayText;
        }
      }
      @media print {
        [part='add'] {
          display: none;
        }
      }
    `,
  ];


  override render() {
    const hidden = this.hiddenCount;
    const counter = hidden > MAX_COUNTER ? `${MAX_COUNTER}+` : String(hidden);
    const addDisabled = this.disabled || this.full;
    return html`<div
      part="base"
      role="list"
      aria-label=${ifDefined(this.label || undefined)}
      style=${styleMap({
        '--war-avatar-group-overlap': String(this.overlap / 100),
      })}
    >
      <slot @slotchange=${this.handleSlotChange}></slot>
      ${
        hidden > 0
          ? html`<span class="extra" role="listitem"
              ><button
                part="overflow"
                type="button"
                aria-label=${this.getDefaultLabel(this.overflowLabel, 'avatarGroupMore').replace(
                  '{count}',
                  hidden.toLocaleString(),
                )}
                @click=${() => this.activateOverflow()}
              >
                +${counter}
              </button></span
            >`
          : nothing
      }
      ${
        this.addButton
          ? html`<span class="extra" role="listitem"
              ><button
                part="add"
                type="button"
                aria-label=${this.getDefaultLabel(this.addLabel, 'avatarGroupAdd')}
                aria-disabled=${addDisabled ? 'true' : 'false'}
                tabindex=${addDisabled ? '-1' : '0'}
                @click=${() => this.activateAdd()}
              >
                <span aria-hidden="true">+</span>
              </button></span
            >`
          : nothing
      }
    </div>`;
  }
}

// The group draws avatars from `items`, so it registers them itself: by name,
// which a bundler keeps when it drops side-effect imports.
defineWarElement('avatar', WarAvatar);
defineWarElement('avatar-group', WarAvatarGroup);
