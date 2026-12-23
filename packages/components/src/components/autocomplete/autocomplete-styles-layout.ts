import { css } from 'lit';

/** Layout styles for WarAutocomplete. */
export const AUTOCOMPLETE_LAYOUT_STYLES = css`
      @layer war.components {
        [part='icon'] {
          margin-inline-end: var(--war-space-xs);
        }
        [part='meta'] {
          float: inline-end;
          margin-inline-start: var(--war-space-sm);
          font-size: var(--war-font-size-sm);
          opacity: 0.8;
        }
        [part='reason'] {
          display: block;
          font-size: var(--war-font-size-sm);
          font-style: italic;
        }
        :host([truncate]) [part~='option'] {
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        [part='spacer'] {
          inline-size: 100%;
        }
        [part~='option'] {
          padding: var(--war-space-xs) var(--war-control-padding-inline);
          cursor: pointer;
        }
        [part='hint'],
        [part='error-message'] {
          position: absolute;
          inset-block-start: 100%;
          font-size: 0.85em;
        }
        :host([touch-target-mode]) [part='input'],
        :host([touch-target-mode]) [part~='option'],
        :host([touch-target-mode]) [part='clear'],
        :host([touch-target-mode]) [part='tag-remove'] {
          min-block-size: 44px;
          min-inline-size: 44px;
        }
        [part='clear'],
        [part='tag-remove'],
        [part~='option'] {
          min-block-size: var(--war-autocomplete-touch, 24px);
        }
        [part='clear'],
        [part='tag-remove'] {
          min-inline-size: 24px;
        }
        [part='input']:focus-visible {
          outline: var(--war-focus-ring-width, 2px) solid
            var(--war-color-focus, var(--war-color-primary));
          outline-offset: 1px;
        }
        @media (forced-colors: active) {
          [part='base'],
          [part='listbox'] {
            border: 1px solid CanvasText;
          }
          [part~='option-active'] {
            outline: 2px solid Highlight;
            forced-color-adjust: none;
            background: Highlight;
            color: HighlightText;
          }
          [part='selected-indicator'] {
            forced-color-adjust: none;
            color: CanvasText;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          :host([respect-reduced-motion]) * {
            transition: none !important;
            animation: none !important;
            scroll-behavior: auto !important;
          }
        }
        :host([field-variant='filled']) [part='base'] {
          background: var(
            --war-color-surface-variant,
            var(--war-color-surface)
          );
          border: 0;
          border-block-end: 2px solid var(--war-color-border);
        }
        :host([field-variant='underlined']) [part='base'] {
          background: transparent;
          border: 0;
          border-block-end: 1px solid var(--war-color-border);
          border-radius: 0;
        }
        :host([field-variant='search']) [part='base']::before {
          content: '\\1F50D';
          padding-inline-start: var(--war-space-sm);
        }
        :host([field-size='sm']) [part='input'] {
          min-block-size: calc(var(--war-control-block-size) * 0.8);
          font-size: var(--war-font-size-sm);
        }
        :host([field-size='lg']) [part='input'] {
          min-block-size: calc(var(--war-control-block-size) * 1.25);
          font-size: var(--war-font-size-lg, 1.125em);
        }
        :host([label-position='floating']) [part='label'] {
          position: absolute;
          inset-inline-start: var(--war-control-padding-inline);
          inset-block-start: 50%;
          translate: 0 -50%;
          pointer-events: none;
          transition: all 120ms ease;
        }
        :host([label-position='floating']:focus-within) [part='label'],
        :host([label-position='floating'][data-filled]) [part='label'] {
          inset-block-start: 0;
          font-size: 0.75em;
        }
        :host([field-status='error']) [part='base'] {
          border-color: var(--war-color-danger, var(--war-color-border));
        }
        :host([field-status='warning']) [part='base'] {
          border-color: var(--war-color-warning, var(--war-color-border));
        }
        :host([field-status='success']) [part='base'] {
          border-color: var(--war-color-success, var(--war-color-border));
        }
        :host([clear-visibility='hover']:not(:hover):not(:focus-within))
          [part='clear'],
        :host([clear-visibility='focus']:not(:focus-within)) [part='clear'] {
          visibility: hidden;
        }
        [part='spinner'] {
          inline-size: 1em;
          block-size: 1em;
          border: 2px solid var(--war-color-border);
          border-block-start-color: var(--war-color-primary);
          border-radius: 50%;
          animation: war-ac-spin 0.8s linear infinite;
        }
        @keyframes war-ac-spin {
          to {
            transform: rotate(360deg);
          }
        }
        :host([field-density='compact']) {
          --war-density-scale: 0.8;
        }
        :host([field-density='spacious']) {
          --war-density-scale: 1.25;
        }
        :host([field-density='compact']) [part~='option'],
        :host([field-density='spacious']) [part~='option'] {
          padding-block: calc(var(--war-space-xs) * var(--war-density-scale));
        }
        :host([field-density='compact']) [part='input'],
        :host([field-density='spacious']) [part='input'] {
          min-block-size: calc(
            var(--war-control-block-size) * var(--war-density-scale)
          );
        }
        mark[part='match'] {
          background: var(--war-ac-match-bg, transparent);
          color: var(--war-ac-match-color, inherit);
          font-weight: var(--war-ac-match-weight, 600);
        }
        [part='input']:focus-visible,
        [part~='option-active'] {
          outline-color: var(--war-ac-focus-color, var(--war-color-primary));
          outline-width: var(--war-ac-focus-width, 2px);
          outline-offset: var(--war-ac-focus-offset, 1px);
        }
        [part='ghost'] {
          position: absolute;
          inset-inline-start: var(--war-control-padding-inline);
          inset-block: 0;
          display: flex;
          align-items: center;
          pointer-events: none;
          color: var(--war-color-on-disabled);
          white-space: pre;
        }
        [part='ghost-typed'] {
          visibility: hidden;
        }
        [part~='avatar'] {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          inline-size: 1.75em;
          block-size: 1.75em;
          margin-inline-end: var(--war-space-xs);
          overflow: hidden;
          border-radius: 50%;
          background: var(--war-color-border);
          font-size: 0.75em;
        }
        [part~='avatar-square'] {
          border-radius: var(--war-radius-sm, 4px);
        }
        [part='avatar-image'] {
          inline-size: 100%;
          block-size: 100%;
          object-fit: cover;
        }
        [part='selected-indicator'] {
          margin-inline-end: var(--war-space-xs);
        }
        [part='group-label'] {
          position: static;
        }
        :host([sticky-group-headers]) [part='group-label'] {
          position: sticky;
          inset-block-start: 0;
          background: var(--war-color-surface);
        }
        [part~='option-active'] {
          background: var(--war-color-primary);
          color: var(--war-color-on-primary);
        }
        [part~='option'][aria-selected='true'] {
          font-weight: var(--war-font-weight-semibold);
        }
        [part~='option'][aria-disabled='true'] {
          color: var(--war-color-on-disabled);
          cursor: default;
        }
        [part='description'] {
          display: block;
          font-size: var(--war-font-size-sm);
          opacity: 0.8;
        }
        [part='match'] {
          background: transparent;
          color: inherit;
          font-weight: var(--war-font-weight-semibold);
          text-decoration: underline;
        }
        [part='group-label'] {
          padding: var(--war-space-xs) var(--war-control-padding-inline);
          font-size: var(--war-font-size-sm);
          font-weight: var(--war-font-weight-semibold);
          opacity: 0.8;
        }
        [part='empty'] {
          padding: var(--war-space-xs) var(--war-control-padding-inline);
          font-style: italic;
        }
      }
`;
