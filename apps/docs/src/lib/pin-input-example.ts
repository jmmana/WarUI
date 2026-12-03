import { check, choice, defineElementExample } from './element-example.js';

const { source, example, create } = defineElementExample({
  tag: 'war-pin-input',
  names: {
    html: 'war-pin-input',
    react: 'WarPinInput',
    angular: 'war-pin-input-angular',
    vue: 'WarPinInput',
    blazor: 'WarPinInput',
  },
});

export { check, choice };
export type { Attribute } from './element-example.js';
export const pinInputSource = source;
export const pinInputExample = example;
export const pinInput = create;
