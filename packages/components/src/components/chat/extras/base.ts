import { css } from 'lit';
import { WarElement } from '../../../base/war-element.js';
import { extraMessages, fill, type WarChatExtraMessages } from './i18n.js';

/** Shared base of the WarChat extras: localized strings, formatting and a reduced-motion switch. */
export abstract class WarChatExtra extends WarElement {
  static override properties = {
    locale: { type: String },
    labels: { attribute: false },
  };
  declare locale: string;
  declare labels: Partial<WarChatExtraMessages> | undefined;

  constructor() {
    super();
    this.locale = '';
  }

  protected get tongue(): string {
    return this.locale || this.ownerDocument.documentElement.lang || 'en';
  }

  protected get t(): WarChatExtraMessages {
    // A table an app registered may predate newer keys, so English fills the gaps.
    return { ...extraMessages('en'), ...extraMessages(this.tongue, this.labels) };
  }

  protected f(
    template: string,
    values: Record<string, string | number> = {},
  ): string {
    return fill(template, values, this.tongue);
  }

  protected get reducedMotion(): boolean {
    return (
      typeof matchMedia === 'function' &&
      matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }
}

/** Visual tokens shared by every extra. Colours come only from theme tokens. */
export const extraStyles = css`
  :host {
    display: inline-flex;
    align-items: center;
    gap: var(--war-space-xs, 0.25rem);
  }
  :host([hidden]) {
    display: none;
  }
  .sr-only {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  button {
    font: inherit;
    color: inherit;
    background: var(--war-chat-extra-button-background, transparent);
    border: 1px solid var(--war-chat-extra-button-border, var(--war-color-border));
    border-radius: var(--war-radius-sm, 0.375rem);
    min-inline-size: var(--war-chat-touch-target, 2rem);
    min-block-size: var(--war-chat-touch-target, 2rem);
    padding: var(--war-space-xs, 0.25rem) var(--war-space-sm, 0.5rem);
    cursor: pointer;
  }
  button:hover:not(:disabled) {
    background: var(--war-color-surface-hover, var(--war-color-surface-variant));
  }
  button[aria-pressed='true'] {
    background: var(--war-color-primary-container, var(--war-color-surface-variant));
  }
  button:disabled {
    cursor: not-allowed;
    opacity: var(--war-opacity-disabled, 0.5);
  }
  @media (pointer: coarse) {
    button {
      --war-chat-touch-target: 2.75rem;
    }
  }
  @media (forced-colors: active) {
    button {
      border-color: ButtonText;
      forced-color-adjust: auto;
    }
    button[aria-pressed='true'] {
      outline: 2px solid Highlight;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    * {
      transition: none !important;
      animation: none !important;
    }
  }
`;
