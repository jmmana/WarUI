import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A10-F20',
  'Internationalisation conformance harness',
  'The harness runs scripted counting, IME and event scenarios against this field and reports each one.',
  {
    attributes: [
      ['label', 'Name'],
      ['counter', 'used'],
    ],
    setup: (element) => {
      const demo = demoTools(element);
      demo.button('Run harness', async () => {
        const { runWarTextBoxI18nHarness } = await import('@warlockcode/warui');
        const report = await runWarTextBoxI18nHarness(demo.field);
        return {
          passed: report.filter((check) => check.passed).length,
          total: report.length,
          failures: report.filter((check) => !check.passed),
        };
      });
    },
  },
);
