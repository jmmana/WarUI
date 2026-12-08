import { selectDemo, cities } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A17-F19',
  'Multi-Select Tag Theming',
  'Chips and the overflow button are themed through their own variables and parts.',
  {
    attributes: [
      ['label', 'Skills'],
      ['multiple', true],
    ],
    options: cities,
    props: { value: cities.slice(0, 4), maxTags: 2 },
    setup: (el, target) => {
      const style = el.ownerDocument.createElement('style');
      style.textContent = `
        war-select.themed {
          --war-select-tag-radius: 999px;
          --war-select-tag-background: var(--war-color-surface);
        }
        war-select.themed::part(more) { text-decoration: underline; }
        war-select.themed::part(tag-remove):focus-visible { outline: 2px solid var(--war-color-primary); }`;
      target.append(style);
    },
    actions: {
      themed: (el) => el.classList.add('themed'),
      default: (el) => el.classList.remove('themed'),
      compact: (el) => (el.density = 'compact'),
      'show 3': (el) => (el.maxTags = 3),
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
