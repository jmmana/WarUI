import type { WarStepper } from '@warlockcode/warui';
import { defineKitExample } from './kit-example.js';

export const warStepperExample = defineKitExample<WarStepper>({
  tag: 'war-stepper',
  react: 'WarStepper',
  events: ['war-step-change', 'war-complete', 'war-skip', 'war-error'],
  prepare(stepper) {
    stepper.setAttribute('label', 'Checkout');
    stepper.actions = true;
    stepper.steps = [
      { id: 'cart', label: 'Cart', content: 'Three items in your cart.' },
      {
        id: 'address',
        label: 'Address',
        content: 'Where should it go?',
        optional: true,
      },
      { id: 'pay', label: 'Payment', content: 'Choose how to pay.' },
      { id: 'review', label: 'Review', content: 'Check and confirm.' },
    ];
  },
  show: (stepper) => stepper.reset(),
});
