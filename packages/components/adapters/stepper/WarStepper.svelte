<script lang="ts">
  import { onMount, type Snippet } from 'svelte';
  import type { WarStepper as WarStepperElement, WarStepperAdapterChange, WarStepperAdapterProps, WarStepperStep } from '@warlockcode/warui';
  import { warStepperAdapterBridge } from '@warlockcode/warui';

  let {
    activeStep = $bindable(0), linear = false, steps = [], children,
    onActiveStepChange, onstepchange, onbeforestepchange, oncomplete,
  }: {
    activeStep?: number; linear?: boolean; steps?: WarStepperStep[];
    children?: Snippet;
    onActiveStepChange?: (index: number) => void;
    onstepchange?: (detail: WarStepperAdapterChange) => void;
    onbeforestepchange?: WarStepperAdapterProps['onBeforeStepChange'];
    oncomplete?: WarStepperAdapterProps['onComplete'];
  } = $props();
  let element: WarStepperElement;
  let bridge = $state<ReturnType<typeof warStepperAdapterBridge>>();
  onMount(() => {
    bridge = warStepperAdapterBridge(element, () => ({
      activeStep, linear, steps,
      onActiveStepChange(index) { activeStep = index; onActiveStepChange?.(index); },
      onStepChange: onstepchange, onBeforeStepChange: onbeforestepchange, onComplete: oncomplete,
    }));
    bridge.update();
    return () => bridge?.dispose();
  });
  $effect(() => { activeStep; linear; steps; bridge?.update(); });
</script>

<war-stepper bind:this={element} active-step={activeStep} {linear} label="Steps">
  {@render children?.()}
</war-stepper>
