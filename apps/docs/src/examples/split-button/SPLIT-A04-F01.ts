import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  'SPLIT-A04-F01',
  'Form button semantics (type="button" | "submit" | "reset") & <form> integration',
  'type="submit" or "reset" makes the primary button act on its form.',
  {
    setup: ({ d, stage, log, button, el }) => {
      const form = el('form') as HTMLFormElement;
      stage.append(form);
      form.append(el('input', '', { name: 'title', value: 'My draft' }), d);
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        log(`submitted: ${String(new FormData(form).get('title'))}`);
      });
      for (const type of ['button', 'submit', 'reset'] as const)
        button(type, () => {
          d.type = type;
          log(`type: ${type}`);
        });
    },
    code: "const form = el('form') as HTMLFormElement;\nstage.append(form);\nform.append(el('input', '', { name: 'title', value: 'My draft' }), d);\nform.addEventListener('submit', (event) => { event.preventDefault(); log(`submitted: ${String(new FormData(form).get('title'))}`); });\nfor (const type of ['button', 'submit', 'reset'] as const)\n  button(type, () => { d.type = type; log(`type: ${type}`); });",
  },
);
