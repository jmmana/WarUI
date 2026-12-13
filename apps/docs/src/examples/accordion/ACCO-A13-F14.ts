import { WAR_ACCORDION_THEME_TOKENS, applyAccordionTokens } from '@warlockcode/warui';
import { accordionExample } from '../../lib/accordion-example.js';
import { choice } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A13-F14',
  title: 'Theming playground with design tokens',
  expected:
    'Token edits apply instantly through custom properties. Invalid values are reported and not applied.',
  controls: [
    choice('radius', '--war-accordion-item-radius', '0', ['0', '4px', '8px', '16px', 'huge']),
    choice('padding', '--war-accordion-pad-block', 'var(--war-space-sm)', ['0', '4px', '12px', 'var(--war-space-sm)']),
    choice('duration', '--war-accordion-duration', '200ms', ['0ms', '200ms', '600ms', '5']),
  ],
  markup: () => '',
  setup(accordion, values, log) {
    accordion.items = ['Shipping', 'Returns'].map((header) => ({
      value: header.toLowerCase(),
      header,
      content: `${header} details`,
    }));
    const errors = applyAccordionTokens(accordion, {
      '--war-accordion-item-radius': String(values.radius),
      '--war-accordion-pad-block': String(values.padding),
      '--war-accordion-duration': String(values.duration),
    });
    log(
      [`${WAR_ACCORDION_THEME_TOKENS.length} tokens editable`, ...Object.values(errors)].join('\n'),
    );
  },
});
