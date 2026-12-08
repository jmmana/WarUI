import { progressThemeCss, progressTokens } from '@warlockcode/warui';
import { advance, progressFeatures } from './progress-bar-features.js';

export const progressA08 = progressFeatures('A08', {
  F01: {
    title: 'Design tokens',
    text: 'Custom properties restyle the bar.',
    props: {
      value: 60,
      style:
        '--war-progress-bar-track-size: 1rem; --war-progress-bar-radius: 0',
    },
  },
  F03: {
    title: 'High-contrast theme',
    text: 'A strong outline and fill.',
    props: { value: 60, contrast: 'high', size: 'lg' },
  },
  F04: {
    title: 'Density and size scales',
    text: 'Compact to comfortable spacing.',
    props: { value: 60, heading: 'Density' },
    actions: [
      ['compact', (el) => (el.density = 'compact')],
      ['comfortable', (el) => (el.density = 'comfortable')],
    ],
  },
  F05: {
    title: 'Exposed parts',
    text: '::part() reaches inner elements.',
    props: { value: 60, heading: 'Parts', 'show-value': true },
    setup(element, target) {
      element.className = 'parts';
      const style = target.ownerDocument.createElement('style');
      style.textContent =
        'war-progress-bar.parts::part(heading){text-transform:uppercase}';
      target.append(style);
    },
  },
  F06: {
    title: 'State attributes for styling',
    text: 'data-state can be selected from outside.',
    props: { value: 60, controls: true },
    setup(element, target) {
      const log = target.ownerDocument.createElement('output');
      element.addEventListener('war-state-change', () =>
        log.append(`${element.dataset.state} `),
      );
      target.append(log);
    },
  },
  F07: {
    title: 'Brand theming kit',
    text: 'A theme is generated from token values.',
    props: { value: 60, class: 'brand' },
    setup(_element, target) {
      const style = target.ownerDocument.createElement('style');
      style.textContent = progressThemeCss('war-progress-bar.brand', {
        '--war-progress-bar-fill': 'var(--war-color-success)',
        '--war-progress-bar-track-size': '12px',
      });
      target.append(style);
    },
  },
  F08: {
    title: 'Colour scales and categorical palettes',
    text: 'Parts cycle through theme colours.',
    props: {
      legend: true,
      segments: [
        { value: 25, label: 'A' },
        { value: 25, label: 'B' },
        { value: 25, label: 'C' },
        { value: 25, label: 'D' },
      ],
    },
  },
  F09: {
    title: 'Typography and number styling',
    text: 'Tabular numbers and a size token.',
    props: {
      value: 11,
      'show-value': true,
      style: '--war-progress-bar-font-size: 1.25rem',
    },
    actions: [advance],
  },
  F10: {
    title: 'Custom templates and slots',
    text: 'Slots add your own content.',
    props: { value: 60, 'show-state-icon': true },
    setup(element, target) {
      const note = target.ownerDocument.createElement('small');
      note.textContent = 'Custom footer content';
      element.append(note);
    },
  },
  F11: {
    title: 'Scoped theming and inheritance',
    text: 'A container token themes its bars.',
    props: { value: 60 },
    setup(_element, target) {
      target.style.setProperty(
        '--war-progress-bar-fill',
        'var(--war-color-warning)',
      );
    },
  },
  F12: {
    title: 'Token export and strict style policies',
    text: 'The token list can be exported.',
    props: { value: 60 },
    setup(_element, target) {
      const output = target.ownerDocument.createElement('pre');
      output.textContent = progressTokens.join('\\n');
      target.append(output);
    },
  },
});
