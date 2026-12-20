import type { SpinnerControllerAriaProps, SpinnerControllerCancelProps, SpinnerControllerLabelProps, SpinnerControllerState } from './spinner-controller-types.js';

/** Builds the ARIA attributes of the spinner element. */
export function buildSpinnerAriaProps(state: SpinnerControllerState): SpinnerControllerAriaProps {
  const base: SpinnerControllerAriaProps = {
    'data-war-spinning': String(state.spinning) as 'true' | 'false',
    'data-war-mode': state.mode,
    'data-war-determinate': String(state.determinate) as 'true' | 'false',
  };
  if (state.decorative) {
    base['aria-hidden'] = 'true';
    return base;
  }
  if (state.role) base.role = state.role;
  base['aria-busy'] = String(state.spinning) as 'true' | 'false';
  if (state.role === 'none') return base;
  if (state.role === 'progressbar') {
    base['aria-label'] = state.label;
    base['aria-valuemin'] = String(state.min);
    base['aria-valuemax'] = String(state.max);
    if (state.determinate) {
      base['aria-valuenow'] = String(state.value);
      if (state.valueText) base['aria-valuetext'] = state.valueText;
    }
  } else if (state.label) {
    base['aria-label'] = state.label;
    if (state.valueText) base['aria-valuetext'] = state.valueText;
  }
  return base;
}

/** Builds the props of the visible label element. */
export function buildSpinnerLabelProps(id: string, state: SpinnerControllerState): SpinnerControllerLabelProps {
  return {
    id: `${id}-label`,
    ...(state.determinate ? { 'aria-hidden': 'true' as const } : {}),
    textContent: state.label,
  };
}

/** Builds the props of the cancel button. */
export function buildSpinnerCancelProps(state: SpinnerControllerState, cancelLabel: string, cancel: () => boolean): SpinnerControllerCancelProps {
  const visible = state.cancelable && state.spinning && !state.destroyed;
  return {
    type: 'button',
    hidden: !visible,
    disabled: !visible || state.canceled,
    'aria-disabled': String(!visible || state.canceled) as 'true' | 'false',
    'aria-label': cancelLabel,
    onClick: () => {
      cancel();
    },
  };
}
