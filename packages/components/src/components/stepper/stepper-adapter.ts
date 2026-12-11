import type { WarStepper } from './war-stepper.js';
import type { WarStepperStep } from './stepper-model.js';

/** Navigation payload shared by framework callback props. */
export interface WarStepperAdapterChange {
  from: number;
  to: number;
  previous: string;
  step: string;
  cause: string;
  requested?: boolean;
}

/** Read these properties reactively; undefined activeStep selects uncontrolled mode. */
export interface WarStepperAdapterProps {
  activeStep?: number;
  linear?: boolean;
  steps?: WarStepperStep[];
  onActiveStepChange?: (index: number) => void;
  onStepChange?: (detail: WarStepperAdapterChange) => void;
  onBeforeStepChange?: (event: CustomEvent<WarStepperAdapterChange>) => void;
  onComplete?: (detail: { values: Record<string, unknown>; completed: string[]; skipped: string[] }) => void;
}

/** Framework lifecycle bridge. The caller owns reactive scheduling and disposal. */
export function warStepperAdapterBridge(
  element: WarStepper,
  props: () => WarStepperAdapterProps,
): { update(): void; dispose(): void } {
  let disposed = false;
  const change = (event: Event): void => {
    if (disposed || event.target !== element) return;
    const detail = (event as CustomEvent<WarStepperAdapterChange>).detail;
    props().onActiveStepChange?.(detail.to);
    props().onStepChange?.(detail);
  };
  const before = (event: Event): void => {
    if (!disposed && event.target === element)
      props().onBeforeStepChange?.(event as CustomEvent<WarStepperAdapterChange>);
  };
  const complete = (event: Event): void => {
    if (!disposed && event.target === element)
      props().onComplete?.((event as CustomEvent<Parameters<NonNullable<WarStepperAdapterProps['onComplete']>>[0]>).detail);
  };
  element.addEventListener('war-step-change', change);
  element.addEventListener('war-before-step-change', before);
  element.addEventListener('war-complete', complete);
  return {
    update() {
      if (disposed) return;
      const current = props();
      element.controlled = current.activeStep !== undefined;
      if (current.activeStep !== undefined) element.activeStep = current.activeStep;
      element.linear = current.linear ?? false;
      if (current.steps !== undefined) element.steps = current.steps;
    },
    dispose() {
      disposed = true;
      element.removeEventListener('war-step-change', change);
      element.removeEventListener('war-before-step-change', before);
      element.removeEventListener('war-complete', complete);
    },
  };
}
