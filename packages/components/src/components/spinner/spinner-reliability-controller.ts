import { Announcer } from './spinner-a11y.js';
import { systemSpinnerClock } from './spinner-reliability-clock.js';
import type { SpinnerController, SpinnerControllerAriaProps, SpinnerControllerCancelProps, SpinnerControllerLabelProps, SpinnerControllerOptions, SpinnerControllerState } from './spinner-controller-types.js';
import { resolveSpinnerControllerOptions } from './spinner-controller-options.js';
import { buildSpinnerControllerState } from './spinner-controller-state.js';
import { buildSpinnerAriaProps, buildSpinnerCancelProps, buildSpinnerLabelProps } from './spinner-controller-props.js';
import { applyControllerPatch, cancelController, destroyController, clearControllerSlowTimer, clearControllerStallTimer, computeControllerState, createControllerRuntime, notifyController, watchControllerMotion, syncControllerAnnounce, syncControllerSlowHint, syncControllerStall, type ControllerRuntime } from './spinner-controller-runtime.js';
export type { SpinnerController, SpinnerControllerAriaProps, SpinnerControllerCancelProps, SpinnerControllerLabelProps, SpinnerControllerOptions, SpinnerControllerState } from './spinner-controller-types.js';
let nextControllerId = 1;
/**
 * Framework-agnostic headless spinner state machine (`SPIN-A09-F12`).
 * Zero CSS dependencies, SSR-safe in Node.js, with full WAI-ARIA prop getters,
 * clamped progress math, reduced-motion detection, debounced live announcements,
 * and stall watchdog support.
 */
export function createSpinnerController(
  initial: SpinnerControllerOptions = {},
): SpinnerController {
  const id = `war-spinner-ctrl-${nextControllerId++}`;
  const clock = initial.clock ?? systemSpinnerClock;
  const options = resolveSpinnerControllerOptions(initial);
  const rt = createControllerRuntime(clock, options);

  const handleMotionChange = (event: { matches: boolean }): void => {
    rt.motionMatches = Boolean(event.matches);
    notifyController(rt);
  };

  watchControllerMotion(rt, handleMotionChange);

  const initialSnap = computeControllerState(rt);
  rt.lastProgressValue = initialSnap.determinate ? initialSnap.value : undefined;
  syncControllerStall(rt, false);
  syncControllerSlowHint(rt);
  syncControllerAnnounce(rt);

  const setState = (patch: Partial<SpinnerControllerOptions>): void => applyControllerPatch(rt, patch);

  const cancel = (): boolean => cancelController(rt);

  const subscribe = (
    listener: (state: SpinnerControllerState) => void,
  ): (() => void) => {
    rt.subscribers.add(listener);
    return () => {
      rt.subscribers.delete(listener);
    };
  };

  const destroy = (): void => destroyController(rt, handleMotionChange);

  return {
    getState: () => computeControllerState(rt),
    setState,
    setValue: (value: number): void => setState({ value, determinate: true }),
    setSpinning: (spinning: boolean): void => setState({ spinning }),
    cancel,
    getSpinnerProps: (): SpinnerControllerAriaProps => buildSpinnerAriaProps(computeControllerState(rt)),
    getLabelProps: (): SpinnerControllerLabelProps => buildSpinnerLabelProps(id, computeControllerState(rt)),
    getCancelButtonProps: (): SpinnerControllerCancelProps =>
      buildSpinnerCancelProps(computeControllerState(rt), rt.options.cancelLabel, cancel),
    subscribe,
    destroy,
  };
}
