import { renderGridLink } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

const source = `renderGridLink(cell, row.url, row.label, {
  linkPolicy: { target: '_blank', showHost: true, confirmExternal: true },
});`;
export default {
  featureId: 'GRID-A29-F08',
  title: 'External link privacy and confirmation',
  description: 'Inspect the real destination before leaving the page.',
  expectedBehavior:
    'External links hide the referrer, prevent opener access, and optionally ask for confirmation.',
  controls: [
    {
      name: 'target',
      label: 'Link target',
      type: 'select',
      default: '_blank',
      options: [
        { label: 'New tab', value: '_blank' },
        { label: 'Same tab', value: '_self' },
      ],
    },
    {
      name: 'show',
      label: 'Show destination host',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'confirm',
      label: 'Confirm external links',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'rel',
      label: 'Extra rel tokens',
      type: 'text',
      default: 'nofollow',
    },
  ],
  api: [
    { kind: 'Property', name: 'linkPolicy', type: 'GridExternalLinkPolicy' },
    { kind: 'Property', name: 'onExternalLinkActivate' },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(target, values) {
    const doc = target.ownerDocument;
    const table = doc.createElement('table');
    table.createCaption().textContent = 'Review destinations';
    const header = doc.createElement('th');
    header.scope = 'col';
    header.textContent = 'Destination';
    table.createTHead().insertRow().append(header);
    const body = table.createTBody();
    const policy = {
      target:
        values.target === '_self' ? ('_self' as const) : ('_blank' as const),
      showHost: values.show === true,
      confirmExternal: values.confirm === true,
      rel: String(values.rel),
    };
    for (const [label, url] of [
      ['Partner portal', 'https://bücher.example/'],
      ['Help center', 'https://example.org/'],
      ['Grid docs', new URL('./', doc.baseURI).href],
    ] as const) {
      renderGridLink(body.insertRow().insertCell(), url, label, {
        linkPolicy: policy,
      });
    }
    target.append(table);
  },
} satisfies Example;
