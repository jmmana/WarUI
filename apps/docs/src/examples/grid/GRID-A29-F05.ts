import {
  createGridCspStyles,
  gridColumnWidthRule,
  type GridStyleInjection,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

const source = `const styles = createGridCspStyles(root, { styleInjection: 'constructable' });
styles.replace(gridColumnWidthRule(1, 160));`;
const nonce = 'wargrid-example';
const css =
  'body{font:1rem system-ui;margin:1rem} table{border-collapse:collapse;width:max-content} th,td{border:1px solid gray;padding:.4rem;min-inline-size:4rem} th{background:Canvas} .pinned :is(th,td):first-child{position:sticky;inset-inline-start:0;background:Canvas}';
export default {
  featureId: 'GRID-A29-F05',
  title: 'Strict Content Security Policy',
  description:
    'Resize the grid under a policy that blocks unauthorized inline styles.',
  expectedBehavior:
    'Authorized styles apply without violations. The legacy style triggers a violation.',
  controls: [
    {
      name: 'strategy',
      label: 'Style strategy',
      type: 'select',
      default: 'constructable',
      options: [
        { label: 'Constructable stylesheet', value: 'constructable' },
        { label: 'Nonce', value: 'nonce' },
        { label: 'External CSS', value: 'external' },
      ],
    },
    { name: 'nonce', label: 'Provide nonce', type: 'checkbox', default: true },
    {
      name: 'legacy',
      label: 'Apply legacy inline styles',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'width',
      label: 'First column width',
      type: 'number',
      min: 64,
      max: 480,
      default: 160,
    },
    {
      name: 'pinned',
      label: 'Pin first column',
      type: 'checkbox',
      default: false,
    },
  ],
  api: [
    { kind: 'Method', name: 'createGridCspStyles' },
    { kind: 'Property', name: 'cspNonce', type: 'string' },
    { kind: 'Property', name: 'styleInjection', type: 'GridStyleInjection' },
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
    const iframe = doc.createElement('iframe');
    iframe.title = 'Grid under strict CSP';
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    status.textContent = '0 CSP violations';
    iframe.addEventListener('load', () => {
      const child = iframe.contentDocument;
      if (!child?.querySelector('meta[http-equiv="Content-Security-Policy"]'))
        return;
      let violations = 0;
      const strategy = values.strategy as GridStyleInjection;
      const styles = createGridCspStyles(child, {
        styleInjection:
          strategy === 'nonce' && !values.nonce ? 'external' : strategy,
        ...(values.nonce && { cspNonce: nonce }),
        onCspViolation(event) {
          status.textContent = `${++violations} CSP violations · ${event.violatedDirective}`;
        },
      });
      styles.replace(css + gridColumnWidthRule(1, Number(values.width)));
      if (values.legacy) {
        const legacy = child.createElement('style');
        legacy.textContent = 'td { color: red; }';
        child.head.append(legacy);
      }
    });
    iframe.srcdoc = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'self'; style-src 'self' 'nonce-${nonce}'; script-src 'self'"></head><body><table data-grid-csp${values.pinned ? ' class="pinned"' : ''}><caption>Contacts</caption><thead><tr><th scope="col">Name</th><th scope="col">Office</th></tr></thead><tbody><tr><td>Ada</td><td>Bogotá</td></tr><tr><td>Lin</td><td>Medellín</td></tr></tbody></table></body></html>`;
    target.append(iframe, status);
  },
} satisfies Example;
