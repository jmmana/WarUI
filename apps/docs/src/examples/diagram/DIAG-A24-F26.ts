import { DEFAULT_DIAGRAM_MESSAGES, pseudoLocalizeDiagramMessages } from '@warlockcode/warui-core';
import { addReadout, addTable, lab, loadFlow, selectOptions } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A24-F26',
  title: 'Pseudo-localization and RTL stress mode',
  description: 'Pseudo-localization accents every letter and expands text by about 35% so truncation and untranslated strings show up; the rtl mode forces right-to-left text.',
  expectedBehavior: 'The toolbar shows accented, longer strings; hard-coded English that remains is a bug.',
  controls: [{ name: 'mode', label: 'Mode', type: 'select', default: 'accent', options: selectOptions(['off', 'accent', 'rtl']) }],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 4);
    if (values.mode !== 'off') el.messages = pseudoLocalizeDiagramMessages(DEFAULT_DIAGRAM_MESSAGES, values.mode === 'rtl' ? 'rtl' : 'accent');
    if (values.mode === 'rtl') el.textDirection = 'rtl';
    setTimeout(() => {
      addReadout(target).textContent = el.extras.t('toolbar.fit');
    });
  },
});
