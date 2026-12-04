import { check, choice, defineElementExample } from './element-example.js';

const { source, example, create } = defineElementExample({
  tag: 'war-button',
  names: {
    html: 'war-button',
    react: 'WarButton',
    angular: 'war-button-angular',
    vue: 'WarButton',
    blazor: 'WarButton',
  },
});

export { check, choice };
export const buttonSource = source;
export const buttonExample = example;
export const button = create;
