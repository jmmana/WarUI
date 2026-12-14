import { hoverText, parseDeclarationDocs } from '@warlockcode/warui';
import { accordionExample } from '../../lib/accordion-example.js';
import { choice } from '../../lib/element-example.js';

const excerpt = `
  /** \`single\` closes the open item when another one opens. */
  declare expandMode: WarAccordionExpandMode;
  /** \`collapsible="false"\` keeps at least one item open. */
  declare collapsible: boolean;
  /** Heading level used for every item header (2-6). */
  declare headingLevel: number | 'auto';
`;

export default accordionExample({
  id: 'ACCO-A13-F06',
  title: 'JSDoc-rich IntelliSense',
  expected:
    'Selecting a member shows the hover content built from the declaration text: signature, description and deprecation.',
  controls: [choice('member', 'member', 'expandMode', ['expandMode', 'collapsible', 'headingLevel'])],
  markup: () => '',
  setup(accordion, values, log) {
    accordion.remove();
    const docs = parseDeclarationDocs(excerpt);
    const hit = docs[String(values.member)];
    log(hit ? hoverText(hit) : 'no documentation');
  },
});
