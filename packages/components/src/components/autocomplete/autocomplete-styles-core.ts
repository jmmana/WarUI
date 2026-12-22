import { css } from 'lit';

/** Core styles for WarAutocomplete. */
export const AUTOCOMPLETE_CORE_STYLES = css`
      @layer war.base, war.theme, war.components;
      @layer war.components {
        :host {
          display: inline-block;
          position: relative;
          min-inline-size: 12rem;
        }
        :host([hidden]) {
          display: none;
        }
        [part='base'] {
          position: relative;
          display: flex;
          align-items: center;
          gap: var(--war-space-xs);
        }
        [part='input'] {
          flex: 1;
          min-inline-size: 0;
          min-block-size: var(--war-control-block-size);
          padding-inline: var(--war-control-padding-inline);
          border: var(--war-border-width) solid var(--war-color-border);
          border-radius: var(--war-radius-md);
          background: var(--war-color-surface);
          color: inherit;
          font: inherit;
        }
        [part='input']:disabled {
          background: var(--war-color-disabled);
          color: var(--war-color-on-disabled);
        }
        [part='clear'] {
          border: 0;
          background: transparent;
          color: inherit;
          font: inherit;
          cursor: pointer;
        }
        [part='listbox'] {
          position: absolute;
          inset-inline: 0;
          z-index: var(--war-autocomplete-z, var(--war-z-dropdown, 10));
          margin-block-start: var(--war-space-xs);
          translate: var(--war-autocomplete-shift, 0) 0;
          transform-origin: top center;
          max-block-size: var(--war-autocomplete-max-height, 16rem);
          overflow-y: auto;
          border: var(--war-ac-border-width, var(--war-border-width)) solid
            var(--war-color-border);
          border-radius: var(--war-ac-radius, var(--war-radius-md));
          background: var(--war-color-surface);
          box-shadow: var(--war-ac-popup-shadow, var(--war-elevation-md));
        }
        [part='listbox'][hidden] {
          display: none;
        }
        [part='listbox'] {
          margin-block-start: var(--war-autocomplete-gap, var(--war-space-xs));
        }
        :host([data-placement='top']) [part='listbox'] {
          inset-block-end: 100%;
          margin-block-start: 0;
          margin-block-end: var(--war-autocomplete-gap, var(--war-space-xs));
          transform-origin: bottom center;
        }
        :host([data-anchor-hidden]) [part='listbox'] {
          visibility: hidden;
        }
        [part='input'] {
          min-inline-size: var(--war-ac-min-input, 0);
        }
        :host([theme='high-contrast']) [part='listbox'],
        :host([theme='high-contrast-dark']) [part='listbox'],
        :host([theme='high-contrast']) [part='base'],
        :host([theme='high-contrast-dark']) [part='base'] {
          border-width: 2px;
          box-shadow: none;
        }
        :host([theme='high-contrast']) [part~='option-active'],
        :host([theme='high-contrast-dark']) [part~='option-active'] {
          outline: 3px solid var(--war-color-focus, var(--war-color-text));
          outline-offset: -3px;
        }
        :host([unstyled]) [part] {
          all: revert;
        }
        :host([unstyled]) [hidden] {
          display: none;
        }
        :host([reduce-motion='always']) * {
          animation: none !important;
          transition: none !important;
        }
        :host([full-width]) {
          display: block;
          inline-size: 100%;
        }
        :host(:dir(rtl)) [part='toggle'],
        :host([dir='rtl']) [part='toggle'] {
          scale: var(--war-ac-mirror, 1) 1;
        }
        :host([animation='fade']) [part='listbox'] {
          animation: war-ac-fade 120ms ease-out;
        }
        :host([animation='scale']) [part='listbox'] {
          animation: war-ac-scale 120ms ease-out;
        }
        @keyframes war-ac-fade {
          from {
            opacity: 0;
          }
        }
        @keyframes war-ac-scale {
          from {
            opacity: 0;
            transform: scale(0.96);
          }
        }
        :host([popup-placement='top']) [part='listbox'] {
          inset-block-end: 100%;
          margin-block-start: 0;
          margin-block-end: var(--war-autocomplete-gap, var(--war-space-xs));
        }
        :host([list-width='auto']) [part='listbox'] {
          inset-inline-end: auto;
          min-inline-size: max-content;
        }
        :host([list-width='min']) [part='listbox'] {
          inset-inline-end: auto;
          min-inline-size: 100%;
          inline-size: max-content;
        }
        :host([dividers]) [part~='option'] + [part~='option'] {
          border-block-start: var(--war-border-width) solid
            var(--war-color-border);
        }
        [part='header'],
        [part='footer-text'] {
          padding: var(--war-space-xs) var(--war-control-padding-inline);
          font-size: var(--war-font-size-sm);
          opacity: 0.8;
        }
        [part='icon'] {
`;
