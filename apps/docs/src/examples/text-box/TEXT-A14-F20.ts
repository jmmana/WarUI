import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A14-F20',
  'Semver-covered testing contract',
  'The contract lists the parts, events and attributes a test may rely on; a change needs a major version.',
  {
    attributes: [
      ['label', 'Name'],
      ['counter', 'used'],
    ],
    setup: (element) => {
      const demo = demoTools(element);
      demo.button('Show contract', async () => {
        const { WAR_TEXT_BOX_TESTING_CONTRACT: contract } =
          await import('@warlockcode/warui');
        const missing = contract.parts.always.filter(
          (part) => !element.shadowRoot?.querySelector(`[part~="${part}"]`),
        );
        return { contract, missingInThisField: missing };
      });
    },
  },
);
