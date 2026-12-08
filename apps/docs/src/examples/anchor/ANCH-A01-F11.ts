import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  "ANCH-A01-F11",
  "Programmatic navigation",
  "scrollTo(id) jumps to a section from code.",
  {
    setup: ({ d, button }) => {
      for (const id of ['usage', 'reference', 'introduction'])
        button(`scrollTo('${id}')`, () => d.scrollTo(id));
    },
    code: "for (const id of ['usage', 'reference', 'introduction'])\n  button(`scrollTo('${id}')`, () => d.scrollTo(id));",
  },
);
