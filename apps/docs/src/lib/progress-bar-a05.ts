import {
  bindProgressTask,
  pollProgress,
  progressQueue,
  trackProgressEvents,
} from '@warlockcode/warui';
import { advance, progressFeatures } from './progress-bar-features.js';

export const progressA05 = progressFeatures('A05', {
  F01: {
    title: 'Upload and download tracking',
    text: 'Progress events drive the bar.',
    props: { 'show-value': true, heading: 'Upload' },
    setup(element, target) {
      const xhr = new EventTarget();
      trackProgressEvents(element, xhr);
      let loaded = 0;
      const button = target.ownerDocument.createElement('button');
      button.textContent = 'Send chunk';
      button.addEventListener('click', () => {
        loaded = Math.min(1000, loaded + 250);
        xhr.dispatchEvent(
          Object.assign(new Event('progress'), {
            lengthComputable: true,
            loaded,
            total: 1000,
          }),
        );
      });
      target.append(button);
    },
  },
  F02: {
    title: 'Multi-file queue',
    text: 'Files share one bar by size.',
    props: { legend: true },
    setup(element) {
      const queue = progressQueue([
        { name: 'a.zip', size: 300, loaded: 300 },
        { name: 'b.mp4', size: 700, loaded: 200 },
      ]);
      element.segments = queue.parts;
      element.remainingItems = queue.remaining;
    },
  },
  F03: {
    title: 'Polling and server-sent progress',
    text: 'A poller reads until completion.',
    props: { 'show-value': true },
    actions: [
      [
        'Start polling',
        (el) => {
          let value = 0;
          pollProgress(el, () => (value += 20), 300);
        },
      ],
    ],
  },
  F04: {
    title: 'Promise and task binding',
    text: 'The bar follows a promise.',
    props: { 'show-state-icon': true },
    actions: [
      [
        'Run task',
        (el) => {
          el.reset();
          void bindProgressTask(
            el,
            new Promise((done) => setTimeout(done, 1200)),
          );
        },
      ],
    ],
  },
  F05: {
    title: 'Form and wizard integration',
    text: 'Wizard steps; the value joins the form.',
    props: {
      name: 'wizard',
      steps: [
        { value: 1, label: 'One' },
        { value: 1, label: 'Two' },
      ],
      'current-step': 0,
    },
    actions: [
      ['Next', (el) => (el.currentStep = ((el.currentStep ?? 0) + 1) % 3)],
    ],
  },
  F06: {
    title: 'Profile and goal completion',
    text: 'Show what is left to reach a goal.',
    props: {
      value: 3,
      max: 5,
      'value-format': 'fraction',
      'show-value': true,
      'remaining-items': 2,
      heading: 'Profile',
    },
  },
  F07: {
    title: 'Media playback and seeking',
    text: 'Click the bar to seek.',
    props: {
      value: 30,
      max: 180,
      buffer: 90,
      interactive: true,
      label: 'Seek',
      'value-format': 'fraction',
      'show-value': true,
    },
  },
  F08: {
    title: 'Quota, usage and limits',
    text: 'Usage past the limit is stated.',
    props: {
      value: 9,
      max: 10,
      limit: 8,
      unit: 'GB',
      'value-format': 'fraction',
      'show-value': true,
      zones: [{ from: 8, color: 'danger' }],
    },
  },
  F09: {
    title: 'Events and imperative API',
    text: 'Events are listed as they fire.',
    props: { value: 90 },
    actions: [['increment(10)', (el) => el.increment(10)]],
    setup(element, target) {
      const log = target.ownerDocument.createElement('output');
      for (const type of ['war-change', 'war-complete'])
        element.addEventListener(type, () => log.append(`${type} `));
      target.append(log);
    },
  },
  F10: {
    title: 'Analytics-free usage hooks',
    text: 'A local callback sees usage; nothing is sent.',
    props: { value: 10, controls: true },
    setup(element, target) {
      const log = target.ownerDocument.createElement('output');
      element.onUsage = (name) => log.append(`${name} `);
      target.append(log);
    },
  },
  F11: {
    title: 'State persistence and resume',
    text: 'The value survives a reload.',
    props: { 'persist-key': 'warui-docs-progress', 'show-value': true },
    actions: [advance],
  },
  F12: {
    title: 'Testing and debugging helpers',
    text: 'snapshot() describes what is shown.',
    props: { value: 33 },
    setup(element, target) {
      const output = target.ownerDocument.createElement('pre');
      void element.updateComplete.then(() => {
        output.textContent = JSON.stringify(element.snapshot());
      });
      target.append(output);
    },
  },
});
