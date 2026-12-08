import { sequenceProgress } from '@warlockcode/warui';
import { advance, progressFeatures } from './progress-bar-features.js';

export const progressA06 = progressFeatures('A06', {
  F01: {
    title: 'Fill animation and easing',
    text: 'Duration and easing are tokens.',
    props: { value: 20, style: '--war-progress-bar-duration: 800ms' },
    actions: [advance],
  },
  F02: {
    title: 'Show delay to avoid flicker',
    text: 'Fast tasks never flash a bar.',
    props: { value: 20, 'show-delay': 600 },
  },
  F03: {
    title: 'Auto hide on completion',
    text: 'The bar leaves after it finishes.',
    props: { value: 80, 'auto-hide': 800, 'min-visible': 1000 },
    actions: [
      ['Finish', (el) => el.complete()],
      ['Reset', (el) => el.reset()],
    ],
  },
  F04: {
    title: 'Completion celebration',
    text: 'A short bounce marks success.',
    props: { value: 90, celebrate: true },
    actions: [advance],
  },
  F05: {
    title: 'Pause when hidden',
    text: 'Animation stops in background tabs.',
    props: { indeterminate: true, 'pause-when-hidden': true },
  },
  F06: {
    title: 'Looping and repeating tasks',
    text: 'The bar restarts after each cycle.',
    props: { value: 80, loop: true, 'auto-reset': 600 },
    actions: [advance],
  },
  F07: {
    title: 'Sequencing several bars',
    text: 'The second bar starts after the first.',
    props: { label: 'Download' },
    setup(element, target) {
      const second = element.cloneNode() as typeof element;
      second.label = 'Install';
      const wait = () => new Promise((done) => setTimeout(done, 900));
      const button = target.ownerDocument.createElement('button');
      button.textContent = 'Run both';
      button.addEventListener('click', () => {
        element.reset();
        second.reset();
        void sequenceProgress([
          [element, wait],
          [second, wait],
        ]);
      });
      target.append(second, button);
    },
  },
  F08: {
    title: 'Pulse and attention cues',
    text: 'A pulse draws attention.',
    props: { value: 40, pulse: true },
  },
  F09: {
    title: 'Frame-rate friendly updates',
    text: 'Many writes become one paint per frame.',
    props: { 'frame-sync': true, 'show-value': true },
    actions: [
      [
        '1000 updates',
        (el) => {
          for (let i = 0; i <= 1000; i++) el.value = i / 12;
        },
      ],
    ],
  },
  F10: {
    title: 'Count-up numbers',
    text: 'The number counts to its new value.',
    props: { value: 10, 'count-up': 700, 'show-value': true },
    actions: [
      ['Jump to 90', (el) => (el.value = 90)],
      ['Back to 10', (el) => (el.value = 10)],
    ],
  },
  F11: {
    title: 'Interaction with the bar',
    text: 'Click or drag keys to choose a value.',
    props: { value: 40, interactive: true, 'show-value': true, step: 5 },
  },
  F12: {
    title: 'Disabled and idle appearance',
    text: 'Idle and disabled bars look different.',
    props: { value: 40 },
    actions: [
      ['Toggle disabled', (el) => (el.disabled = !el.disabled)],
      ['Idle', (el) => (el.value = 0)],
    ],
  },
});
