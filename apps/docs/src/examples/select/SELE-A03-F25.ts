import { selectDemo, many } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A03-F25',
  'Large Selection Performance',
  'With 10,000 options, a summary or a tag limit keeps the number of chips in the DOM constant.',
  {
    attributes: [
      ['label', 'Rows'],
      ['multiple', true],
      ['virtual', true],
      ['max-tags', 3],
    ],
    options: many,
    props: { value: [] },
    state: (el) => {
      const root = el.shadowRoot;
      const chips = root?.querySelectorAll('[part=tag]').length ?? 0;
      const nodes = root?.querySelectorAll('*').length ?? 0;
      return `selected: ${(el.getValue() as unknown[]).length} | chips in DOM: ${chips} | shadow nodes: ${nodes}`;
    },
    actions: {
      'Select 100': (el) => (el.value = many.slice(0, 100)),
      'Select 1,000': (el) => (el.value = many.slice(0, 1000)),
      'Select 10,000': (el) => (el.value = many),
      'Chips with limit': (el) => {
        el.tagDisplay = 'chips';
        el.summaryThreshold = 0;
        el.maxTags = 3;
      },
      'Summary above 50': (el) => {
        el.tagDisplay = 'chips';
        el.maxTags = 0;
        el.summaryThreshold = 50;
      },
    },
  },
);
