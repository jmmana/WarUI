import { selectDemo, numbered } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A17-F06',
  'High-Contrast Theme and Forced-Colors Support',
  'A high-contrast token set; forced-colors mode uses system keywords so focus and selection stay visible.',
  {
    attributes: [
      ['label', 'Option'],
      ['value', 'Two'],
    ],
    options: ['One', 'Two', 'Three'],
    actions: {
      'high contrast': (el) =>
        el.setAttribute('data-war-theme', 'high-contrast'),
      light: (el) => el.setAttribute('data-war-theme', 'light'),
    },
    state: (el) => `theme: ${el.getAttribute('data-war-theme') ?? 'default'}`,
  },
);
