import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A08-F18',
  title: 'State contrast audit',
  description: 'auditWarButtonContrast measures rest, hover, active and focus.',
  expectedBehavior: 'The measured ratios are listed.',
  markup: `<war-button>Audit me</war-button>`,
  setup(stage, log) {
    const button = stage.querySelector('war-button');
    if (button)
      void import('@warlockcode/warui').then(async (ui) => {
        const results = await ui.auditWarButtonContrast(
          button as InstanceType<typeof ui.WarButton>,
        );
        log(
          results
            .map((r) => `${r.state} ${r.ratio?.toFixed(2) ?? 'unmeasured'}`)
            .join(', '),
        );
      });
  },
});
