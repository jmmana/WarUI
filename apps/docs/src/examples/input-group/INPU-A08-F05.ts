import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A08-F05',
  'Exposed parts',
  '::part selectors style the group, addons and inputs.',
  {
    attributes: [
      ['label', 'Parts'],
      ['prefix', '$'],
      ['action-label', 'Pay'],
    ],
    setup: ({ stage, button, el }) => {
      const style = el('style');
      stage.append(style);
      for (const part of ['group', 'addon', 'input', 'button', 'label'])
        button(
          part,
          () =>
            (style.textContent = `war-input-group::part(${part}){outline:3px dashed tomato}`),
        );
    },
    code: "const style = el('style');\nstage.append(style);\nfor (const part of ['group', 'addon', 'input', 'button', 'label']) button(part, () => (style.textContent = `war-input-group::part(${part}){outline:3px dashed tomato}`));",
  },
);
