import { check, choice, defineElementExample } from './element-example.js';

const { source, example, create } = defineElementExample({
  tag: 'war-countdown',
  names: {
    html: 'war-countdown',
    react: 'WarCountdown',
    angular: 'war-countdown-angular',
    vue: 'WarCountdown',
    blazor: 'WarCountdown',
  },
});

export { check, choice };
export const countdownSource = source;
export const countdownExample = example;
export const countdown = create;
