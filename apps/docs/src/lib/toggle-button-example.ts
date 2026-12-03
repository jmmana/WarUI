import { check, choice, defineElementExample } from './element-example.js';

const { source, example, create } = defineElementExample({
  tag: 'war-toggle-button',
  names: {
    html: 'war-toggle-button',
    react: 'WarToggleButton',
    angular: 'war-toggle-button-angular',
    vue: 'WarToggleButton',
    blazor: 'WarToggleButton',
  },
});

export { check, choice };
export const toggleButtonSource = source;
export const toggleButtonExample = example;
export const toggleButton = create;
