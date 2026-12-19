import { css } from 'lit';

/** Styles (layout) for WarDivider. */
export const DIVIDER_LAYOUT_STYLES = css`
      :host {
        display: block;
        --war-divider-line: var(
          --war-divider-color,
          var(--war-color-border-subtle)
        );
        --war-divider-size: var(--war-border-width);
        margin-block: var(--war-divider-gap, 0);
        padding-inline: var(--war-divider-inset-start, 0)
          var(--war-divider-inset-end, 0);
      }
      :host([orientation='vertical']) {
        display: inline-flex;
        align-self: stretch;
        min-block-size: 1em;
        margin-block: 0;
        margin-inline: var(--war-divider-gap, 0);
        padding-inline: 0;
        padding-block: var(--war-divider-inset-start, 0)
          var(--war-divider-inset-end, 0);
      }
      :host([tone='primary']) {
        --war-divider-line: var(--war-divider-color, var(--war-color-primary));
      }
      :host([tone='success']) {
        --war-divider-line: var(--war-divider-color, var(--war-color-success));
      }
      :host([tone='warning']) {
        --war-divider-line: var(--war-divider-color, var(--war-color-warning));
      }
      :host([tone='danger']) {
        --war-divider-line: var(--war-divider-color, var(--war-color-danger));
      }
      :host([tone='info']) {
        --war-divider-line: var(--war-divider-color, var(--war-color-info));
      }
      :host([tone='neutral']) {
        --war-divider-line: var(
          --war-divider-color,
          var(--war-color-border-subtle)
        );
      }
      [part='line'] {
        inline-size: var(--war-divider-length, 100%);
        margin-inline: var(--war-divider-align-start, auto)
          var(--war-divider-align-end, auto);
        border: 0;
        border-block-start: var(--war-divider-size)
          var(--war-divider-style, solid) var(--war-divider-line);
        opacity: var(--war-divider-opacity, 1);
      }
      :host([line-style='double']) [part='line'] {
        border-block-start-width: calc(var(--war-divider-size) * 3);
      }
      :host([orientation='vertical']) [part='line'] {
        inline-size: 0;
        block-size: var(--war-divider-length, 100%);
        margin: var(--war-divider-align-start, auto) 0
          var(--war-divider-align-end, auto);
        border-block-start: 0;
        border-inline-start: var(--war-divider-size)
          var(--war-divider-style, solid) var(--war-divider-line);
      }
      :host([orientation='vertical'][line-style='double']) [part='line'] {
        border-inline-start-width: calc(var(--war-divider-size) * 3);
      }
      :host([data-compact]) [part='icon'],
      :host([data-compact]) [part='action'] {
        display: none;
      }
      :host([data-compact]) [part='text'] {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        max-inline-size: 100%;
      }
      :host([data-static]) *,
      :host([data-static]) *::before,
      :host([data-static]) *::after {
        animation: none !important;
        transition: none !important;
      }
      [part='state'],
      [part='summary'],
      [part='error'] {
        font-size: var(--war-font-size-sm);
        color: var(--war-color-on-surface-muted, inherit);
      }
      :host([data-compact]) [part='summary'] {
        display: none;
      }
      :host([align='start']) {
        --war-divider-align-start: 0;
        --war-divider-align-end: auto;
      }
      :host([align='end']) {
        --war-divider-align-start: auto;
        --war-divider-align-end: 0;
      }
      :host([gradient='fade']) [part='line'] {
        mask-image: linear-gradient(
          to right,
          transparent,
          var(--war-color-on-surface) 25%,
          var(--war-color-on-surface) 75%,
          transparent
        );
      }
      :host([gradient='fade-start']) [part='line'] {
        mask-image: linear-gradient(
          to right,
          transparent,
          var(--war-color-on-surface) 60%
        );
      }
      :host([gradient='fade-end']) [part='line'] {
        mask-image: linear-gradient(
          to right,
          var(--war-color-on-surface) 40%,
          transparent
        );
      }
      :host([gradient][orientation='vertical']) [part='line'] {
        mask-image: linear-gradient(
          to bottom,
          transparent,
          var(--war-color-on-surface) 25%,
          var(--war-color-on-surface) 75%,
          transparent
        );
      }
      :host([gradient='fade-start'][orientation='vertical']) [part='line'] {
        mask-image: linear-gradient(
          to bottom,
          transparent,
          var(--war-color-on-surface) 60%
        );
      }
      :host([gradient='fade-end'][orientation='vertical']) [part='line'] {
        mask-image: linear-gradient(
          to bottom,
          var(--war-color-on-surface) 40%,
          transparent
        );
      }
      :host([cap='round']) [part='line'] {
        border-radius: var(--war-radius-full);
      }
      :host([pattern='wavy']) [part='line'],
      :host([pattern='zigzag']) [part='line'] {
        border: 0;
        block-size: calc(var(--war-divider-size) * 6);
        background-color: transparent;
        background-size: calc(var(--war-divider-size) * 12) 100%;
        background-repeat: repeat-x;
      }
      :host([pattern='wavy']) [part='line'] {
        background-image: radial-gradient(
          circle at 50% 100%,
          transparent calc(50% - var(--war-divider-size)),
          var(--war-divider-line) calc(50% - var(--war-divider-size)) 50%,
          transparent 50%
        );
      }
      :host([pattern='zigzag']) [part='line'] {
        background-image:
          linear-gradient(135deg, var(--war-divider-line) 25%, transparent 25%),
          linear-gradient(225deg, var(--war-divider-line) 25%, transparent 25%);
      }
      :host([draw-in]) [part='line'] {
        clip-path: inset(0 100% 0 0);
        transition: clip-path
          var(--war-divider-duration, var(--war-duration-slow)) ease-out;
      }
      :host([draw-in][orientation='vertical']) [part='line'] {
        clip-path: inset(0 0 100% 0);
      }
      :host([draw-in][data-drawn]) [part='line'] {
        clip-path: inset(0);
      }
      :host([data-labelled]) {
        display: flex;
        align-items: center;
        gap: var(--war-divider-label-gap, var(--war-space-sm));
      }
      :host([data-labelled][orientation='vertical']) {
        flex-direction: column;
        display: inline-flex;
      }
      :host([data-labelled]) [part='line'] {
        flex: 1 1 0;
        min-inline-size: 0;
      }
      :host([data-labelled][orientation='vertical']) [part='line'] {
        min-block-size: 0;
        inline-size: 0;
      }
      :host([data-labelled][label-position='start'])
        [part='line']:first-of-type {
        flex: 0 0 var(--war-divider-label-offset, 0);
      }
      :host([data-labelled][label-position='end']) [part='line']:last-of-type {
        flex: 0 0 var(--war-divider-label-offset, 0);
      }
      [part='label'] {
        display: inline-flex;
        align-items: center;
        gap: var(--war-space-xs);
        min-inline-size: 0;
        max-inline-size: 100%;
        color: var(--war-divider-label-color, var(--war-color-on-surface));
        font-size: var(--war-divider-label-font-size, var(--war-font-size-sm));
        font-weight: var(
          --war-divider-label-font-weight,
          var(--war-font-weight-normal)
        );
        font-variant-numeric: tabular-nums;
        border-radius: var(--war-divider-label-radius, var(--war-radius-sm, 0));
        margin: 0;
      }
      :host([size='sm']) [part='label'] {
        --war-divider-label-font-size: var(--war-font-size-xs);
      }
      :host([size='lg']) [part='label'] {
        --war-divider-label-font-size: var(--war-font-size-md);
      }
      :host([data-empty-neighbour]) {
        display: none;
      }
      :host([surface='strong']) {
        --war-divider-line: var(--war-divider-color, var(--war-color-border));
      }
      :host([pattern='unread']) {
        --war-divider-line: var(--war-divider-color, var(--war-color-danger));
        --war-divider-label-color: var(--war-color-danger);
      }
      :host([loading]) [part='line'] {
        opacity: 0.4;
        animation: war-divider-pulse 1.2s ease-in-out infinite;
      }
      @keyframes war-divider-pulse {
        50% {
          opacity: 0.15;
        }
      }
`;
