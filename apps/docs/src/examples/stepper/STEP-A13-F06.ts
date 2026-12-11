import { warStepperAdapterBridge, type WarStepperAdapterProps } from '@warlockcode/warui';
import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample('STEP-A13-F06', 'Solid Adapter: Signal-Driven activeStep', 'Live getters drive the element; undefined means uncontrolled.', {
  setup: ({ s, log, button }) => {
    let signal: number | undefined;
    const props: WarStepperAdapterProps = { get activeStep() { return signal; }, onStepChange: (d) => log(`${d.previous} -> ${d.step}`) };
    const bridge = warStepperAdapterBridge(s, () => props);
    bridge.update();
    button('Control at 2', () => { signal = 2; bridge.update(); });
    button('Uncontrolled', () => { signal = undefined; bridge.update(); });
    button('Next', () => s.next());
  },
  code: "const props = { get activeStep() { return signal(); } };\nconst bridge = warStepperAdapterBridge(s, () => props);",
});
