import { css } from 'lit';

/** Styles (appearance) for WarDivider. */
export const DIVIDER_APPEARANCE_STYLES = css`
      [part='item'] {
        display: flex;
        align-items: center;
        gap: var(--war-space-sm);
      }
      [part='item'] + [part='item'] {
        margin-block-start: var(--war-space-sm);
      }
      @media (prefers-reduced-motion: reduce) {
        :host(:not([motion='full'])[loading]) [part='line'] {
          animation: none;
        }
      }
      :host([motion='reduce'][loading]) [part='line'] {
        animation: none;
      }
      @media print {
        :host([print-mode='hide']) {
          display: none;
        }
        :host([print-mode='black']) {
          --war-divider-line: CanvasText;
        }
      }
      @media (forced-colors: active) {
        [part='label'] {
          color: CanvasText;
        }
      }
      [part='label'] .text {
        unicode-bidi: isolate;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        display: block;
      }
      :host([bidi='none']) [part='label'] .text {
        unicode-bidi: normal;
      }
      :host([bidi='plaintext']) [part='label'] .text {
        unicode-bidi: plaintext;
      }
      :host([max-lines]) [part='label'] .text {
        display: -webkit-box;
        -webkit-line-clamp: var(--war-divider-max-lines, 2);
        -webkit-box-orient: vertical;
        white-space: normal;
      }
      :host([label-background]) [part='label'] {
        background: var(
          --war-divider-label-background,
          var(--war-color-surface)
        );
        padding-inline: var(--war-divider-label-padding, var(--war-space-sm));
      }
      :host([label-orientation='rotated'][orientation='vertical'])
        [part='label'] {
        writing-mode: vertical-rl;
      }
      button.toggle,
      button.action {
        font: inherit;
        color: inherit;
        background: none;
        border: 0;
        padding: 0;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: var(--war-space-xs);
      }
      .chevron {
        transition: transform var(--war-duration-fast);
      }
      :host(:not([expanded])) .chevron {
        transform: rotate(-90deg);
      }
      @media (prefers-reduced-motion: reduce) {
        :host(:not([motion='full'])) .chevron {
          transition: none;
        }
        :host(:not([motion='full'])[draw-in]) [part='line'] {
          clip-path: none;
          transition: none;
        }
      }
      :host([self-align='start']) {
        align-self: start;
        justify-self: start;
      }
      :host([self-align='center']) {
        align-self: center;
        justify-self: center;
      }
      :host([self-align='end']) {
        align-self: end;
        justify-self: end;
      }
      :host([self-align='stretch']) {
        align-self: stretch;
        justify-self: stretch;
      }
      :host([variant='text']:not([orientation='vertical'])) [part='line'] {
        border: 0;
        block-size: auto;
        text-align: center;
        line-height: 1;
        color: var(--war-divider-line);
        letter-spacing: var(--war-divider-text-spacing, 0.5em);
      }
      :host([variant='text']:not([orientation='vertical']))
        [part='line']::before {
        content: var(--war-divider-text, '•••');
      }
      :host([resizable]) {
        position: relative;
        touch-action: none;
        cursor: row-resize;
      }
      :host([resizable][orientation='vertical']) {
        cursor: col-resize;
      }
      :host([resizable])::after {
        content: '';
        position: absolute;
        inset-inline: 0;
        inset-block: calc(var(--war-space-md) * -1);
      }
      :host([resizable][orientation='vertical'])::after {
        inset-block: 0;
        inset-inline: calc(var(--war-space-md) * -1);
      }
      :host([for='list']:last-child),
      :host([for='menu']:first-child),
      :host([for='menu']:last-child),
      :host([for='toolbar']:first-child),
      :host([for='toolbar']:last-child),
      :host([data-redundant]),
      :host([data-hidden]) {
        display: none !important;
      }
      :host([motion='reduce']) .chevron {
        transition: none;
      }
      :host([motion='reduce'][draw-in]) [part='line'] {
        clip-path: none;
        transition: none;
      }
      button.toggle,
      button.action {
        min-block-size: var(--war-divider-target-min, 1.5rem);
        min-inline-size: var(--war-divider-target-min, 1.5rem);
      }
      :host([touch-targets]) button.toggle,
      :host([touch-targets]) button.action {
        --war-divider-target-min: 2.75rem;
      }
      :host([touch-targets]) {
        --war-divider-label-gap: var(--war-space-md);
      }
      :host([touch-targets]) [part='label'] .text {
        white-space: normal;
        overflow-wrap: anywhere;
      }
      @media (pointer: coarse) {
        button.toggle,
        button.action {
          --war-divider-target-min: 2.75rem;
        }
      }
      [part='label'] {
        position: relative;
        overflow-wrap: anywhere;
      }
      [part='tooltip'] {
        position: absolute;
        inset-block-start: 100%;
        inset-inline-start: 0;
        z-index: 1;
        max-inline-size: min(20rem, 90vw);
        padding: var(--war-space-xs) var(--war-space-sm);
        border: var(--war-border-width) solid var(--war-color-border);
        border-radius: var(--war-radius-sm, 0);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        font-size: var(--war-font-size-sm);
        white-space: normal;
        overflow-wrap: anywhere;
      }
      [part='tooltip'][hidden] {
        display: none;
      }
      [part='description'] {
        font-size: var(--war-font-size-xs);
        flex: 0 0 100%;
      }
      [part='description'].sr-only {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        margin: -1px;
        padding: 0;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      :host([data-labelled][text-alternative='visible']) {
        flex-wrap: wrap;
      }
      @media (forced-colors: active) {
        [part='line'] {
          border-color: CanvasText;
        }
        :host([variant='text']) [part='line'] {
          color: CanvasText;
        }
        :host([tone='danger'][line-style='solid']) [part='line'] {
          border-block-start-style: double;
          border-inline-start-style: double;
        }
        :host([tone='warning'][line-style='solid']) [part='line'] {
          border-block-start-style: dashed;
          border-inline-start-style: dashed;
        }
        :host([tone='info'][line-style='solid']) [part='line'] {
          border-block-start-style: dotted;
          border-inline-start-style: dotted;
        }
        :host([pattern='unread']) [part='text'] {
          text-decoration: underline;
        }
        [part='tooltip'] {
          border-color: CanvasText;
          background: Canvas;
          color: CanvasText;
        }
        .chevron {
          color: CanvasText;
        }
        button:focus-visible {
          outline-color: Highlight;
        }
      }
`;
