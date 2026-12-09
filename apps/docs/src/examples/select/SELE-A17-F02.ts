import { selectDemo, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A17-F02',
  'Global Token Overrides at Root',
  'A token set on the document applies to every instance.',
  {
    options: plain,
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
    actions: {
      'Pill radius': (el) =>
        el.ownerDocument.documentElement.style.setProperty(
          '--war-radius-md',
          '999px',
        ),
      Restore: (el) =>
        el.ownerDocument.documentElement.style.removeProperty(
          '--war-radius-md',
        ),
    },
  },
);
