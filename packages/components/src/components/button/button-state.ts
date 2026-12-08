import { css } from 'lit';

export interface WarButtonStateFlags {
  disabled: boolean;
  softDisabled: boolean;
  loading: boolean;
  feedback: 'success' | 'error' | undefined;
  readOnly: boolean;
  selected: boolean;
  /** True while the cooldown after an activation runs. */
  cooldown?: boolean;
}

export interface WarButtonActivateEvent {
  pointerType: 'mouse' | 'touch' | 'pen' | 'keyboard' | 'virtual';
  /** Aborted when `pendingPolicy="restart"` supersedes this activation. */
  signal: AbortSignal;
  nativeEvent: Event | undefined;
  /** The button's `value`, so one stable handler can serve many buttons. */
  value: string;
}

export interface WarButtonStateSnapshot extends WarButtonStateFlags {
  state:
    | 'disabled'
    | 'soft-disabled'
    | 'loading'
    | 'cooldown'
    | 'error'
    | 'success'
    | 'readonly'
    | 'selected'
    | 'idle';
  spinnerVisible: boolean;
}

/** Precedence: disabled, soft-disabled, loading, cooldown, feedback, read-only, selected. */
export function resolveButtonState(
  flags: WarButtonStateFlags,
): WarButtonStateSnapshot['state'] {
  if (flags.disabled) return 'disabled';
  if (flags.softDisabled) return 'soft-disabled';
  if (flags.loading) return 'loading';
  if (flags.cooldown) return 'cooldown';
  if (flags.feedback) return flags.feedback;
  if (flags.readOnly) return 'readonly';
  return flags.selected ? 'selected' : 'idle';
}

export function isThenable(value: unknown): value is PromiseLike<unknown> {
  return typeof (value as PromiseLike<unknown> | null)?.then === 'function';
}

export const buttonStateStyles = css`
  :host([data-resolved-scheme='light']) {
    color-scheme: light;
  }
  :host([data-resolved-scheme='dark']) {
    color-scheme: dark;
  }
  [part='base'][data-hovered]:not([aria-disabled='true'])::before {
    opacity: var(--war-button-hover-opacity, 0.08);
  }
  [part='base'][data-pressed]:not([aria-disabled='true'])::before {
    opacity: var(--war-button-active-opacity, 0.16);
  }
  [part='base'][data-selected] {
    box-shadow: inset 0 0 0 2px currentcolor;
  }
  [part='base'][data-state='success'] {
    outline: 2px solid var(--war-color-success);
  }
  [part='base'][data-state='error'] {
    outline: 2px dashed var(--war-color-danger);
  }
  [part='base'][data-spinner-placement='end'] [part='spinner'] {
    order: 1;
  }
  [part='base'][data-spinner-placement='center'] [part='spinner'] {
    position: absolute;
    inset-inline-start: calc(50% - 0.5em);
  }
  [part='base'][data-spinner-placement='center'][data-spinner-visible]
    > :not([part='spinner']) {
    opacity: 0;
  }
  [part='base'][data-spinner-placement='replace'][data-spinner-visible]
    [part='start'] {
    display: none;
  }
  [part='base'][data-locked] [part='label'] {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  @media (prefers-reduced-motion: reduce) {
    [part='spinner'] {
      animation: none;
    }
  }
  @media (forced-colors: active) {
    [part='base'][data-selected] {
      outline: 3px double Highlight;
    }
    [part='base'][data-state='disabled'] {
      color: GrayText;
      border-color: GrayText;
    }
    [part='base'][data-state='soft-disabled'] {
      color: GrayText;
      border-style: dashed;
    }
  }
`;
