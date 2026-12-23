import { css } from 'lit';
import { toneStyles } from '../../base/variants.js';

/** Core styles for WarAvatar. */
export const AVATAR_CORE_STYLES = css`
      :host {
        display: inline-block;
        position: relative;
        vertical-align: middle;
        inline-size: var(--war-avatar-size, var(--war-control-block-size));
        block-size: var(--war-avatar-size, var(--war-control-block-size));
        flex: none;
        --war-avatar-fill: var(--war-color-border-subtle);
        --war-avatar-text: var(--war-color-on-surface);
        --war-avatar-stroke: var(--war-color-border);
        --war-avatar-gap: var(--war-space-sm);
        --war-avatar-pad: var(--war-space-sm);
        --war-avatar-font-family: var(--war-font-family);
        --war-avatar-font-size: 1em;
        --war-avatar-font-weight: var(--war-font-weight-medium, 500);
        --war-avatar-numeric: tabular-nums;
        color-scheme: light dark;
      }
      :host([theme='light']) {
        color-scheme: light;
        --war-avatar-background: var(--war-avatar-background-light, var(--war-color-border-subtle));
        --war-avatar-foreground: var(--war-avatar-foreground-light, var(--war-color-on-surface));
      }
      :host([theme='dark']) {
        color-scheme: dark;
        --war-avatar-background: var(--war-avatar-background-dark, var(--war-color-surface));
        --war-avatar-foreground: var(--war-avatar-foreground-dark, var(--war-color-on-surface));
      }
      :host-context([data-war-theme='dark']):not([theme='light']):not([theme='high-contrast']) {
        color-scheme: dark;
        --war-avatar-background: var(--war-avatar-background-dark, var(--war-color-surface));
        --war-avatar-foreground: var(--war-avatar-foreground-dark, var(--war-color-on-surface));
      }
      :host-context([data-war-theme='light']):not([theme='dark']):not([theme='high-contrast']) {
        color-scheme: light;
        --war-avatar-background: var(--war-avatar-background-light, var(--war-color-border-subtle));
        --war-avatar-foreground: var(--war-avatar-foreground-light, var(--war-color-on-surface));
      }
      :host([theme='high-contrast']),
      :host([data-war-theme='high-contrast']) {
        --war-avatar-ring-width: calc(var(--war-border-width) * 3);
        --war-focus-ring-width: calc(var(--war-focus-width) * 2);
        --war-avatar-stroke: var(--war-color-on-surface);
      }
      :host([density='compact']),
      :host([data-density='compact']) {
        --war-avatar-gap: var(--war-space-xs);
        --war-avatar-pad: var(--war-space-xs);
      }
      :host([density='spacious']),
      :host([data-density='spacious']) {
        --war-avatar-gap: var(--war-space-md);
        --war-avatar-pad: var(--war-space-md);
      }
      :host([font-scale='sm']) { --war-avatar-font-size: 0.875em; }
      :host([font-scale='lg']) { --war-avatar-font-size: 1.25em; }
      :host([data-state~='selected']) [part='base'] {
        outline: var(--war-avatar-ring-width, var(--war-border-width)) solid var(--war-color-focus-ring);
        outline-offset: 1px;
      }
      :host([data-state~='disabled']) { opacity: 0.62; }
      :host([theme='high-contrast']) [part='base'],
      :host([data-war-theme='high-contrast']) [part='base'] {
        border: var(--war-avatar-ring-width) solid var(--war-avatar-stroke);
      }
      @media (prefers-color-scheme: dark) {
        :host(:not([theme='light']):not([theme='high-contrast'])) {
          --war-avatar-background: var(--war-avatar-background-dark, var(--war-color-surface));
          --war-avatar-foreground: var(--war-avatar-foreground-dark, var(--war-color-on-surface));
        }
        :host-context([data-war-theme='light']):not([theme='dark']):not([theme='high-contrast']) {
          color-scheme: light;
          --war-avatar-background: var(--war-avatar-background-light, var(--war-color-border-subtle));
          --war-avatar-foreground: var(--war-avatar-foreground-light, var(--war-color-on-surface));
        }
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
      :host([shape='rounded']) {
        --war-avatar-radius: var(--war-radius-md);
      }
      :host([shape='square']) {
        --war-avatar-radius: 0;
      }
      ${toneStyles('avatar')}
      :host(:hover),
      :host(:focus-within) {
        z-index: 1;
      }
      :host([data-row]) {
        display: inline-flex;
        align-items: center;
        gap: var(--war-space-sm);
        inline-size: auto;
        block-size: auto;
        max-inline-size: 100%;
        min-inline-size: 0;
      }
      :host([interactive]) {
        cursor: pointer;
      }
      .frame {
        position: relative;
        display: block;
        flex: none;
        inline-size: 100%;
        block-size: 100%;
      }
      [part='copy'] {
        position: absolute;
        inset-block-start: 0;
        inset-inline-start: 0;
        z-index: 3;
        inline-size: 40%;
        block-size: 40%;
        min-inline-size: 1.25rem;
        min-block-size: 1.25rem;
        padding: 0;
        border: var(--war-border-width) solid var(--war-color-border-subtle);
        border-radius: var(--war-radius-full);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        font: inherit;
        cursor: pointer;
      }
      :host([data-row]) .frame {
        inline-size: var(--war-avatar-size, var(--war-control-block-size));
        block-size: var(--war-avatar-size, var(--war-control-block-size));
      }
      :host([kind='bot']) [part='base'] {
        border-radius: var(--war-avatar-radius, var(--war-radius-md));
      }
      [part='base'][data-sprite] {
        direction: ltr;
      }
      [part='mark'] {
        position: absolute;
        inset-inline-end: 0;
        inset-block-end: 0;
        display: grid;
        place-items: center;
        inline-size: 40%;
        block-size: 40%;
        border-radius: var(--war-radius-full);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        border: var(--war-border-width) solid var(--war-color-border-subtle);
      }
      [part='mark'] svg {
        inline-size: 75%;
        block-size: 75%;
        fill: currentColor;
      }
      [part='team'] {
        display: grid;
        grid-template-columns: 1fr 1fr;
        grid-template-rows: 1fr 1fr;
        gap: var(--war-border-width);
        inline-size: 100%;
        block-size: 100%;
      }
      [part='team'][data-count='1'] {
        grid-template-columns: 1fr;
        grid-template-rows: 1fr;
      }
      [part='team'][data-count='2'] {
        grid-template-rows: 1fr;
      }
      [part='team'][data-count='3'] [part='tile']:first-child {
        grid-row: span 2;
      }
      [part='tile'] {
        position: relative;
        display: grid;
        place-items: center;
        min-inline-size: 0;
        min-block-size: 0;
        overflow: hidden;
        background: var(--war-color-surface-variant);
        color: var(--war-color-on-surface);
        font-size: var(--war-font-size-xs);
      }
      [part='tile'] img {
        position: absolute;
        inset: 0;
        inline-size: 100%;
        block-size: 100%;
        object-fit: cover;
      }
      [part='text'] {
        display: grid;
        min-inline-size: 0;
        gap: var(--war-avatar-gap, var(--war-space-xs));
      }
      [part='label'],
      [part='subtitle'] {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        unicode-bidi: plaintext;
      }
      :host([writing-mode^='vertical']) [part='text'] { line-height: 1.6; }
      [part='label'] {
        font-family: var(--war-avatar-font-family, var(--war-font-family));
        font-size: var(--war-avatar-font-size, 1em);
        font-weight: var(--war-avatar-font-weight, var(--war-font-weight-semibold));
        font-variant-numeric: var(--war-avatar-numeric, tabular-nums);
      }
      [part='subtitle'] {
        color: var(--war-color-on-surface-muted);
        font-size: calc(var(--war-avatar-font-size, 1em) * 0.875);
        font-variant-numeric: var(--war-avatar-numeric, tabular-nums);
      }
`;
