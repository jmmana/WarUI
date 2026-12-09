import { progressQueue } from '@warlockcode/warui';
import { advance, progressFeatures } from './progress-bar-features.js';

export const progressA10 = progressFeatures('A10', {
  F01: {
    title: 'Plain JavaScript usage',
    text: 'One element and its properties.',
    props: { value: 30 },
    actions: [advance],
  },
  F03: {
    title: 'Angular integration',
    text: 'The Angular wrapper binds inputs.',
    props: { value: 45, 'show-value': true },
  },
  F04: {
    title: 'Vue integration',
    text: 'The Vue wrapper binds props.',
    props: { value: 55, 'show-value': true },
  },
  F05: {
    title: 'Blazor integration',
    text: 'The Blazor component sets parameters.',
    props: { value: 65, 'show-value': true },
  },
  F06: {
    title: 'Forms and state integration',
    text: 'Events keep your state in sync.',
    props: { value: 30, interactive: true, name: 'level' },
    setup(element, target) {
      const output = target.ownerDocument.createElement('output');
      element.addEventListener('war-seek', () => {
        output.textContent = `state: ${element.value}`;
      });
      target.append(output);
    },
  },
  F07: {
    title: 'Server-side rendering and hydration',
    text: 'Attributes alone restore the state after upgrade.',
    props: { value: 70, heading: 'Rendered from markup' },
  },
  F08: {
    title: 'Typed API and events',
    text: 'Events carry typed detail.',
    props: { value: 20, controls: true },
  },
  F09: {
    title: 'Data adapters',
    text: 'Helpers turn data into bar properties.',
    props: { legend: true },
    setup(element) {
      element.segments = progressQueue([
        { name: 'one', size: 1, loaded: 1 },
        { name: 'two', size: 1, loaded: 0.5 },
      ]).parts;
    },
  },
  F10: {
    title: 'Portals and micro-frontends',
    text: 'The bar keeps working when moved.',
    props: { value: 40 },
    actions: [['Move', (el, target) => target.prepend(el)], advance],
  },
  F11: {
    title: 'Lazy loading and bundlers',
    text: 'The package is imported on demand.',
    props: { value: 40 },
  },
  F12: {
    title: 'Testing utilities per framework',
    text: 'Stable hooks and snapshot() support tests.',
    props: { value: 40, 'show-value': true },
  },
});
