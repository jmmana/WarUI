import { warStepperAdapterBridge, type WarStepperAdapterProps } from '@warlockcode/warui';
import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample('STEP-A13-F05', 'Svelte Adapter: bind:activeStep with Runes', 'Two-way binding without feedback loops.', {
  setup: ({ s, log, button }) => {
    const props: WarStepperAdapterProps = {
      activeStep: 0,
      onActiveStepChange: (index) => { props.activeStep = index; bridge.update(); log(`bound activeStep=${index}`); },
    };
    const bridge = warStepperAdapterBridge(s, () => props);
    bridge.update();
    button('Next', () => s.next());
    button('Set bound value to 0', () => { props.activeStep = 0; bridge.update(); log('parent wrote 0'); });
  },
  code: "const bridge = warStepperAdapterBridge(s, () => props);\nprops.onActiveStepChange = (i) => { props.activeStep = i; bridge.update(); };",
});
