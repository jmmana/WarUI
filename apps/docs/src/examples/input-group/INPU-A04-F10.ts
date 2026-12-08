import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A04-F10',
  'Group value model',
  'format and parse choose the shape of the group value.',
  {
    attributes: [['label', 'Version']],
    setup: ({ g, log, button }) => {
      g.inputs = ['major', 'minor'].map((name) => ({
        name,
        placeholder: name,
      }));
      g.format = (v) => (v.major ? `v${v.major}.${v.minor ?? 0}` : '');
      g.parse = (text) => {
        const [major = '', minor = ''] = text.replace('v', '').split('.');
        return { major, minor };
      };
      button('Set v3.2', () => (g.value = 'v3.2'));
      button('Read', () => log({ value: g.value, values: g.values }));
    },
    code: "g.inputs = ['major', 'minor'].map((name) => ({ name, placeholder: name }));\ng.format = (v) => (v.major ? `v${v.major}.${v.minor ?? 0}` : '');\ng.parse = (text) => { const [major = '', minor = ''] = text.replace('v', '').split('.'); return { major, minor }; };\nbutton('Set v3.2', () => (g.value = 'v3.2'));\nbutton('Read', () => log({ value: g.value, values: g.values }));",
  },
);
