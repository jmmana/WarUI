import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A10-F18',
  'Design-System Preset Adapters',
  'A preset is a set of tokens you apply in one call.',
  {
    setup: ({ s, log, button }) => {
      const presets = {
        rounded: {
          '--war-stepper-marker-radius': '50%',
          '--war-radius-md': '999px',
        },
        sharp: { '--war-stepper-marker-radius': '0', '--war-radius-md': '0' },
      };
      for (const [name, tokens] of Object.entries(presets))
        button(name, () => {
          for (const [k, v] of Object.entries(tokens))
            s.style.setProperty(k, v);
          log(name);
        });
    },
    code: "const presets = { rounded: { '--war-stepper-marker-radius': '50%', '--war-radius-md': '999px' }, sharp: { '--war-stepper-marker-radius': '0', '--war-radius-md': '0' } };\nfor (const [name, tokens] of Object.entries(presets)) button(name, () => { for (const [k, v] of Object.entries(tokens)) s.style.setProperty(k, v); log(name); });",
  },
);
