import { css } from 'lit';
import { toneStyles } from '../../base/variants.js';

/** States styles for WarButtonGroup. */
export const BUTTON_GROUP_STATES_STYLES = css`
      /* Attached: outer corners only, borders shared. */
      [part='group'][data-attached][data-axis='x'] ::slotted(war-button),
      [part='group'][data-attached][data-axis='x'] .trigger {
        --war-button-radius: 0;
      }
      [part='group'][data-attached][data-axis='y'] ::slotted(war-button),
      [part='group'][data-attached][data-axis='y'] .trigger {
        --war-button-radius: 0;
      }
      [part='group'][data-attached][data-axis='x'] ::slotted([data-war-group-position='first']),
      [part='group'][data-attached][data-axis='x'] .trigger[data-position='first'] {
        --war-button-radius: var(--war-button-group-radius, var(--war-radius-md)) 0 0 var(--war-button-group-radius, var(--war-radius-md));
      }
      [part='group'][data-attached][data-axis='x'] ::slotted([data-war-group-position='last']),
      [part='group'][data-attached][data-axis='x'] .trigger[data-position='last'] {
        --war-button-radius: 0 var(--war-button-group-radius, var(--war-radius-md)) var(--war-button-group-radius, var(--war-radius-md)) 0;
      }
      :host(:dir(rtl)) [part='group'][data-attached][data-axis='x'] ::slotted([data-war-group-position='first']),
      :host(:dir(rtl)) [part='group'][data-attached][data-axis='x'] .trigger[data-position='first'],
      [part='group'][dir='rtl'][data-attached][data-axis='x'] ::slotted([data-war-group-position='first']),
      [part='group'][dir='rtl'][data-attached][data-axis='x'] .trigger[data-position='first'] {
        --war-button-radius: 0 var(--war-button-group-radius, var(--war-radius-md)) var(--war-button-group-radius, var(--war-radius-md)) 0;
      }
      :host(:dir(rtl)) [part='group'][data-attached][data-axis='x'] ::slotted([data-war-group-position='last']),
      :host(:dir(rtl)) [part='group'][data-attached][data-axis='x'] .trigger[data-position='last'],
      [part='group'][dir='rtl'][data-attached][data-axis='x'] ::slotted([data-war-group-position='last']),
      [part='group'][dir='rtl'][data-attached][data-axis='x'] .trigger[data-position='last'] {
        --war-button-radius: var(--war-button-group-radius, var(--war-radius-md)) 0 0 var(--war-button-group-radius, var(--war-radius-md));
      }
      [dir='rtl'] ::slotted([data-war-mirror]),
      [dir='rtl'] [data-war-mirror] {
        transform: scaleX(-1);
      }
      [data-bidi='isolate'] {
        unicode-bidi: isolate;
      }
      [data-bidi='plaintext'] {
        unicode-bidi: plaintext;
      }
      ::slotted(war-button[data-war-group-bidi='isolate']) {
        unicode-bidi: isolate;
      }
      ::slotted(war-button[data-war-group-bidi='plaintext']) {
        unicode-bidi: plaintext;
      }
      [part='empty'] {
        padding-inline: var(--war-space-sm);
        font-size: var(--war-font-size-sm);
        color: var(--war-color-on-surface);
        opacity: 0.75;
      }
      [part='empty'][hidden] {
        display: none;
      }
      :host([writing-mode='vertical-rl']) .wrap,
      :host([writing-mode='vertical-rl']) [part='group'] {
        writing-mode: vertical-rl;
        text-orientation: mixed;
      }
      :host([writing-mode='vertical-lr']) .wrap,
      :host([writing-mode='vertical-lr']) [part='group'] {
        writing-mode: vertical-lr;
        text-orientation: mixed;
      }
      :host([writing-mode='vertical-rl']) [part='label'],
      :host([writing-mode='vertical-lr']) [part='label'],
      :host([writing-mode='vertical-rl']) [part='caption'],
      :host([writing-mode='vertical-lr']) [part='caption'] {
        overflow: visible;
      }
      :host([writing-mode='vertical-rl']) [part='group'] ::slotted(war-button),
      :host([writing-mode='vertical-lr']) [part='group'] ::slotted(war-button) {
        --war-button-label-overflow: visible;
        --war-button-label-white-space: normal;
      }
      [part='group'][data-attached][data-axis='y'] ::slotted([data-war-group-position='first']),
      [part='group'][data-attached][data-axis='y'] .trigger[data-position='first'] {
        --war-button-radius: var(--war-button-group-radius, var(--war-radius-md)) var(--war-button-group-radius, var(--war-radius-md)) 0 0;
      }
      [part='group'][data-attached][data-axis='y'] ::slotted([data-war-group-position='last']),
      [part='group'][data-attached][data-axis='y'] .trigger[data-position='last'] {
        --war-button-radius: 0 0 var(--war-button-group-radius, var(--war-radius-md)) var(--war-button-group-radius, var(--war-radius-md));
      }
      [part='group'][data-attached] ::slotted([data-war-group-position='only']),
      [part='group'][data-attached] .trigger[data-position='only'] {
        --war-button-radius: var(--war-button-group-radius, var(--war-radius-md));
      }
      [part='group'][data-attached][data-axis='x'] ::slotted([data-war-group-position='middle']),
      [part='group'][data-attached][data-axis='x'] ::slotted([data-war-group-position='last']),
      [part='group'][data-attached][data-axis='x'] .trigger[data-position='middle'],
      [part='group'][data-attached][data-axis='x'] .trigger[data-position='last'] {
        margin-inline-start: calc(var(--war-button-group-border-width, var(--war-border-width)) * -1);
      }
      [part='group'][data-attached][data-axis='y'] ::slotted([data-war-group-position='middle']),
      [part='group'][data-attached][data-axis='y'] ::slotted([data-war-group-position='last']),
      [part='group'][data-attached][data-axis='y'] .trigger[data-position='middle'],
      [part='group'][data-attached][data-axis='y'] .trigger[data-position='last'] {
        margin-block-start: calc(var(--war-button-group-border-width, var(--war-border-width)) * -1);
      }
      /* Hover and focus stay on top of the shared border. */
      [part='group'] ::slotted(war-button:hover),
      [part='group'] ::slotted(war-button:focus-within),
      .trigger:hover,
      .trigger:focus-visible {
        position: relative;
        z-index: 1;
      }
      .trigger:focus-visible,
      .item:focus-visible,
      .confirm-action:focus-visible {
        outline: var(--war-button-group-focus-ring-width, var(--war-focus-ring-width, var(--war-focus-width))) solid
          var(--war-button-group-focus-ring-color, var(--war-focus-ring-color, var(--war-color-focus-ring)));
        outline-offset: var(--war-focus-ring-offset, 2px);
      }

      }
      @media (forced-colors: active) {
        [part='group'] ::slotted([data-war-group-separator]),
        [part='group'] .trigger[data-separator] {
          border-color: CanvasText;
        }
        [part='separator'] {
          background: CanvasText;
        }
        [part='group'] .trigger {
          border-color: ButtonText;
        }
      }

      .trigger {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: var(--war-space-xs);
        min-block-size: var(--war-button-group-control-size, var(--war-control-block-size));
        min-inline-size: var(--war-button-group-control-size, var(--war-control-block-size));
        padding-inline: var(--war-space-xs);
        border: var(--war-button-group-border-width, var(--war-border-width)) solid var(--war-group-stroke);
        border-radius: var(--war-button-radius, var(--war-button-group-radius, var(--war-radius-md)));
        background: var(--war-group-fill);
        color: var(--war-group-text);
        font: inherit;
        cursor: pointer;
      }
      .trigger[data-idle] {
        position: absolute;
        visibility: hidden;
        pointer-events: none;
      }
      .trigger svg {
        flex-shrink: 0;
        inline-size: 1em;
        block-size: 1em;
        fill: none;
        stroke: currentColor;
        stroke-width: 2;
      }
      :host([size='sm']) .trigger {
        font-size: var(--war-font-size-sm);
      }
      :host([size='lg']) .trigger {
        font-size: var(--war-font-size-lg);
      }
      :host([variant='secondary']) {
        --war-group-fill: var(--war-color-secondary);
        --war-group-text: var(--war-color-on-secondary);
        --war-group-stroke: var(--war-color-secondary);
      }
      :host([variant='danger']) {
        --war-group-fill: var(--war-color-danger);
        --war-group-text: var(--war-color-on-danger);
        --war-group-stroke: var(--war-color-danger);
      }
      :host([variant='tertiary']),
      :host([variant='ghost']),
      :host([variant='link']) {
        --war-group-fill: var(--war-color-surface);
        --war-group-text: var(--war-color-primary);
      }
      :host([variant='ghost']),
      :host([variant='link']) {
        --war-group-stroke: var(--war-color-surface);
      }
      ${toneStyles('group')}

      [part='panel'] {
        position: absolute;
        z-index: 2;
        inset-block-start: calc(100% + var(--war-space-xs));
        inset-inline-end: 0;
        display: flex;
        flex-direction: column;
        min-inline-size: 10rem;
        max-inline-size: min(24rem, 90vw);
        padding: var(--war-space-xs);
        border: var(--war-button-group-border-width, var(--war-border-width)) solid var(--war-button-group-border, var(--war-color-border));
        border-radius: var(--war-button-group-radius, var(--war-radius-md));
        background: var(--war-button-group-surface, var(--war-color-surface));
        box-shadow: var(--war-button-group-floating-shadow, var(--war-button-group-shadow, var(--war-elevation-md)));
      }
      [part='panel'][hidden] {
        display: none;
      }
      [part='panel'][data-flip-block] {
        inset-block-start: auto;
        inset-block-end: calc(100% + var(--war-space-xs));
      }
      [part='panel'][data-flip-inline] {
        inset-inline-end: auto;
        inset-inline-start: 0;
      }
      .item {
        padding: var(--war-space-xs) var(--war-space-sm);
        border: 0;
        border-radius: var(--war-radius-sm, var(--war-button-group-radius, var(--war-radius-md)));
        background: transparent;
        color: inherit;
        font: inherit;
        text-align: start;
        cursor: pointer;
      }
      .item:hover,
      .item:focus-visible {
        background: var(--war-color-primary-container);
        color: var(--war-color-on-primary-container);
      }
      .item[aria-disabled='true'] {
        color: var(--war-color-on-disabled);
        cursor: default;
      }
      :host([data-no-animate]) [part='indicator'] {
        transition: none;
      }
      ::slotted([data-war-group-windowed]) {
        display: none !important;
      }
      :host([data-compact]) [part='caption'] {
        display: none;
      }
`;
