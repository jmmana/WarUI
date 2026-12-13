import { selectDemo, numbered } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A17-F13',
  'Unstyled Mode',
  'unstyled drops the default look but keeps behaviour, keyboard and ARIA.',
  {
    attributes: [
      ['label', 'Pick one'],
      ['unstyled', true],
    ],
    options: ['Alpha', 'Beta', 'Gamma'],
    actions: {
      styled: (el) => el.removeAttribute('unstyled'),
      unstyled: (el) => el.setAttribute('unstyled', ''),
    },
    state: (el) => `unstyled: ${String(el.hasAttribute('unstyled'))}`,
  },
);
