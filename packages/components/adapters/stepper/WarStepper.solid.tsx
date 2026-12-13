import { createEffect, onCleanup, onMount, type JSX } from 'solid-js';
import type { WarStepper as WarStepperElement, WarStepperAdapterProps } from '@warlockcode/warui';
import { warStepperAdapterBridge } from '@warlockcode/warui';

declare module 'solid-js' {
  namespace JSX {
    interface IntrinsicElements {
      'war-stepper': JSX.HTMLAttributes<WarStepperElement> & { 'active-step'?: number; linear?: boolean };
    }
  }
}

/** Props remain intact so each access participates in Solid dependency tracking. */
export function WarStepper(props: WarStepperAdapterProps & { children?: JSX.Element }) {
  let element!: WarStepperElement;
  let bridge: ReturnType<typeof warStepperAdapterBridge> | undefined;
  onMount(() => {
    bridge = warStepperAdapterBridge(element, () => props);
    bridge.update();
  });
  createEffect(() => {
    // Track the original reactive props even before onMount creates the bridge.
    props.activeStep; props.linear; props.steps;
    bridge?.update();
  });
  onCleanup(() => bridge?.dispose());
  return <war-stepper ref={element} active-step={props.activeStep} linear={props.linear} aria-label="Steps">{props.children}</war-stepper>;
}

/** Declarative content remains owned by Solid, including For and Suspense. */
export function WarStep(props: { id: string; label: string; children?: JSX.Element }) {
  return <section data-id={props.id} data-label={props.label}>{props.children}</section>;
}
