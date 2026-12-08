import { selectDemo, many } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A14-F03',
  'Fixed row height mode',
  'Every row is 44 pixels high.',
  {
    attributes: [
      ['virtual', true],
      ['row-height', '44'],
    ],
    options: many,
    state: (el) =>
      `rows in the DOM: ${el.shadowRoot?.querySelectorAll('[role=option]').length ?? 0} of ${(el.options as unknown[]).length}`,
  },
);
