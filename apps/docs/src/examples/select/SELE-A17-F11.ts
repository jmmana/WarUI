import { selectDemo, numbered } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A17-F11',
  'Class Overrides per Sub-Element',
  'classNames appends your own classes to named parts, without wrappers or deep selectors.',
  {
    attributes: [['label', 'Fruit']],
    options: ['Apple', 'Banana', 'Cherry'],
    props: { classNames: { trigger: 'team-trigger', option: 'team-option' } },
    actions: {
      'add listbox class': (el) =>
        (el.classNames = {
          trigger: 'team-trigger',
          option: 'team-option',
          listbox: 'team-list',
        }),
      reset: (el) => (el.classNames = {}),
    },
    state: (el) => `classes: ${JSON.stringify(el.classNames)}`,
  },
);
