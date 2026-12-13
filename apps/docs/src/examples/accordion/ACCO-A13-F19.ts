import {
  WarAccordion,
  buildCustomElementsManifest,
  checkAccordionTemplate,
  type WarAccordionFramework,
} from '@warlockcode/warui';
import { accordionExample } from '../../lib/accordion-example.js';
import { check, choice } from '../../lib/element-example.js';

const tags: Record<string, [string, string]> = {
  html: ['war-accordion-list', 'expand-mode'],
  react: ['WarAccordionList', 'expandMode'],
  vue: ['WarAccordionList', 'expand-mode'],
  angular: ['war-accordion-list-angular', 'expand-mode'],
};

export default accordionExample({
  id: 'ACCO-A13-F19',
  title: 'Framework typings and Custom Elements Manifest',
  expected:
    'A typo or wrong event name shows the type-check failure with a suggestion. The correct template shows no diagnostics.',
  controls: [
    choice('framework', 'framework', 'html', Object.keys(tags)),
    check('typoAttribute', 'introduce typo in attribute', false),
    check('wrongEvent', 'introduce wrong event name', false),
  ],
  markup: () => '',
  setup(accordion, values, log) {
    accordion.items = [{ value: 'a', header: 'Shipping', content: 'Details' }];
    const [tag, attribute] = tags[String(values.framework)]!;
    const attr = values.typoAttribute ? `${attribute}x` : attribute;
    const handler = values.wrongEvent ? ' @value-chnge="x"' : '';
    const template = `<${tag} ${attr}="single"${values.framework === 'vue' ? handler : ''}></${tag}>`;
    const manifest = buildCustomElementsManifest(WarAccordion as never);
    const diagnostics = checkAccordionTemplate(values.framework as WarAccordionFramework, template, manifest);
    log(
      [template, ...diagnostics.map((d) => `${d.message}${d.suggestion ? ` (did you mean ${d.suggestion}?)` : ''}`)].join('\n') +
        (diagnostics.length ? '' : '\nno diagnostics'),
    );
  },
});
