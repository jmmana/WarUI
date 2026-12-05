import {
  card,
  check,
  panel,
  paragraph,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A08-F10',
    title: 'Micro-frontend scoped custom element registration (defineWarSpinner)',
    description:
      'Allows independent micro-frontends sharing one host page to register WarSpinner under scoped tag names (defineWarSpinner("checkout-spinner")) and route framework wrappers via WarUIConfigProvider.',
    expectedBehavior:
      'Both scoped elements register idempotently and animate independently without CustomElementRegistry collisions.',
    controls: [
      { name: 'prefix', label: 'Custom tag prefix', type: 'text', default: 'checkout' },
      check('spinning', 'Spinning both', true),
    ],
    api: [
      {
        kind: 'function',
        name: 'defineWarSpinner(tagName), WarUIConfigProvider, tagPrefix',
        description:
          'Idempotent scoped custom element registration with conflict-safe diagnostic warning.',
      },
    ],
    async render(target, { prefix, spinning }) {
      const m = await import('@warlockcode/warui');
      const doc = target.ownerDocument;
      const safePrefix =
        String(prefix)
          .toLowerCase()
          .replace(/[^a-z0-9-]/g, '') || 'checkout';
      const tagA = m.defineWarSpinner(`${safePrefix}-a-spinner`);
      const tagB = m.defineWarSpinner(`${safePrefix}-b-spinner`);

      const elA = doc.createElement(tagA) as InstanceType<typeof m.WarSpinner>;
      elA.label = `<${tagA}>`;
      elA.labelPlacement = 'end';
      elA.spinning = Boolean(spinning);

      const elB = doc.createElement(tagB) as InstanceType<typeof m.WarSpinner>;
      elB.label = `<${tagB}>`;
      elB.labelPlacement = 'end';
      elB.variant = 'success';
      elB.spinning = Boolean(spinning);

      const status = paragraph(
        doc,
        `Registered independently: <${tagA}> & <${tagB}> (distinct constructors=${String(customElements.get(tagA) !== customElements.get(tagB))})`,
      );
      target.append(panel(doc, card(doc, elA), card(doc, elB), status));
      await Promise.all([elA.updateComplete, elB.updateComplete]);
    },
  },
  (frame) =>
    frame === 'react'
      ? `defineWarSpinner('checkout-spinner');\n<WarUIConfigProvider tagPrefix="checkout">\n  <WarSpinner />\n</WarUIConfigProvider>`
      : spinnerSource(frame, '', [['label', 'Scoped spinner']]),
);
