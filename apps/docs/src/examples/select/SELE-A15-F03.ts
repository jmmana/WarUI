import { selectDemo } from '../../lib/select-demo-kit.js';

const skills = ['CSS', 'Docker', 'Go', 'HTML', 'Rust', 'SQL', 'TypeScript'];

export default selectDemo(
  'SELE-A15-F03',
  'Configurable serialization strategies',
  'Submit repeated keys, name[] keys, one delimited string or JSON.',
  {
    attributes: [
      ['label', 'Interests'],
      ['multiple', true],
    ],
    form: true,
    options: skills,
    props: { value: ['CSS', 'Go'] },
    actions: {
      repeated: (el) => (el.serialization = 'repeated'),
      brackets: (el) => (el.serialization = 'brackets'),
      delimited: (el) => (el.serialization = 'delimited'),
      json: (el) => (el.serialization = 'json'),
    },
    setup: (el, target) => {
      const out = el.ownerDocument.createElement('output');
      const show = el.ownerDocument.createElement('button');
      show.type = 'button';
      show.textContent = 'Show entries';
      show.onclick = () => {
        const form = el.closest('form');
        if (form)
          out.textContent = JSON.stringify([...new FormData(form).entries()]);
      };
      target.append(show, out);
    },
  },
);
