import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A08-F20',
  title: 'Accessibility test helper',
  description:
    'auditWarButtonA11y checks name, label in name, target size and role.',
  expectedBehavior: 'A clean button reports no issues.',
  markup: `<war-button>Save</war-button>`,
  setup(stage, log) {
    const button = stage.querySelector('war-button');
    if (button)
      void import('@warlockcode/warui').then(async (ui) => {
        const issues = await ui.auditWarButtonA11y(
          button as InstanceType<typeof ui.WarButton>,
        );
        log(`${issues.length} issues`);
      });
  },
});
