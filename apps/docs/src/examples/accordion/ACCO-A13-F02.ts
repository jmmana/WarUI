import {
  WAR_ACCORDION_CONFIG_DEFAULTS as defaults,
  accordionConfigDiff,
  applyAccordionConfig,
  type WarAccordionConfig,
} from '@warlockcode/warui';
import { accordionExample } from '../../lib/accordion-example.js';
import { check, choice } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A13-F02',
  title: 'Live config controls panel',
  expected:
    'Each control changes the live accordion immediately and the readout lists only props that differ from the documented defaults.',
  controls: [
    check('multiple', 'multiple', defaults.multiple),
    check('collapsible', 'collapsible', defaults.collapsible),
    check('disabled', 'disabled', defaults.disabled),
    choice('headingLevel', 'headingLevel', '3', ['2', '3', '4', '5', '6']),
    choice('iconPosition', 'iconPosition', 'start', ['start', 'end']),
    check('animated', 'animated', defaults.animated),
  ],
  markup: () => '',
  setup(accordion, values, log) {
    accordion.items = ['Shipping', 'Returns', 'Warranty', 'Payments'].map((header) => ({
      value: header.toLowerCase(),
      header,
      content: `${header} details`,
    }));
    const config: WarAccordionConfig = {
      multiple: Boolean(values.multiple),
      collapsible: Boolean(values.collapsible),
      disabled: Boolean(values.disabled),
      headingLevel: Number(values.headingLevel),
      iconPosition: values.iconPosition as 'start',
      animated: Boolean(values.animated),
    };
    void accordion.updateComplete
      .then(() => Promise.all(accordion.getItems().map((i) => i.updateComplete)))
      .then(() => {
        applyAccordionConfig(accordion, config);
        log(`changed from defaults: ${JSON.stringify(accordionConfigDiff(config))}`);
      });
  },
});
