import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A07-F02',
  'Keyboard map',
  'Every key and its action is listed and logged.',
  {
    attributes: [
      ['label', 'Search'],
      ['clearable', true],
      ['action-label', 'Go'],
      ['keyboard-navigation', true],
    ],
    setup: ({ g, stage, log, el }) => {
      stage.append(
        el(
          'pre',
          'Enter: submit\nEscape: clear or close\nArrow keys: move between parts\nTab: next control',
        ),
      );
      g.onSubmit = () => log('submit');
      g.addEventListener('keydown', (event) =>
        log(`key ${(event as KeyboardEvent).key}`),
      );
    },
    code: "stage.append(el('pre', 'Enter: submit\\nEscape: clear or close\\nArrow keys: move between parts\\nTab: next control'));\ng.onSubmit = () => log('submit');\ng.addEventListener('keydown', (event) => log(`key ${(event as KeyboardEvent).key}`));",
  },
);
