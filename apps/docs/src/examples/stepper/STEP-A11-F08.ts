import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A11-F08',
  'Pluggable Router Adapter',
  'router connects any routing library with read, write and subscribe.',
  {
    setup: ({ log, button, make }) => {
      let path = '';
      const other = make();
      other.router = {
        read: () => path,
        write: (slug, mode) => {
          path = slug;
          log(`router.${mode}("${slug}")`);
        },
      };
      button('Next', () => other.next());
    },
    code: "let path = '';\nconst other = make();\nother.router = { read: () => path, write: (slug, mode) => { path = slug; log(`router.${mode}(\"${slug}\")`); } };\nbutton('Next', () => other.next());",
  },
);
