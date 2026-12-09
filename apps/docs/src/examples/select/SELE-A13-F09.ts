import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A13-F09',
  'Type-ahead character navigation',
  'Typed letters jump to options, ignoring accents; one letter repeated cycles.',
  {
    attributes: [['label', 'City']],
    options: [
      'Århus',
      'Bogotá',
      'Boston',
      'Évora',
      'Essen',
      'New York',
      'Newark',
    ],
    setup: (el, target) => {
      const buffer = el.ownerDocument.createElement('output');
      el.addEventListener('war-typeahead', (event) => {
        const { detail } = event as CustomEvent<{ buffer: string }>;
        buffer.textContent = `buffer: ${detail.buffer}`;
      });
      target.append(buffer);
    },
    actions: {
      '300 ms': (el) => (el.typeaheadTimeout = 300),
      '1500 ms': (el) => (el.typeaheadTimeout = 1500),
      off: (el) => (el.typeaheadTimeout = 0),
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
