import {
  createGridCspStyles,
  gridColumnWidthRule,
  type GridStyleInjection,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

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
  controls: [],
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
  render(target) {
    const doc = target.ownerDocument;
    const settings = {
      strategy: 'constructable' as GridStyleInjection,
      nonce: true,
      legacy: false,
      width: 160,
      pinned: false,
    };
    const demo = mountGridDemo(target, { height: 280 });
    const iframe = doc.createElement('iframe');
    iframe.title = 'Grid under strict CSP';
    iframe.style.inlineSize = '100%';
    iframe.style.blockSize = '10rem';
    demo.box('Strict CSP frame').append(iframe);
    const status = demo.output('CSP violations', '0 CSP violations', 'CSP');

    iframe.addEventListener('load', () => {
      const child = iframe.contentDocument;
      if (!child?.querySelector('meta[http-equiv="Content-Security-Policy"]'))
        return;
      let violations = 0;
      status.value = '0 CSP violations';
      const styles = createGridCspStyles(child, {
        styleInjection:
          settings.strategy === 'nonce' && !settings.nonce
            ? 'external'
            : settings.strategy,
        ...(settings.nonce && { cspNonce: nonce }),
        onCspViolation(event) {
          status.value = `${++violations} CSP violations \u00b7 ${event.violatedDirective}`;
        },
      });
      styles.replace(css + gridColumnWidthRule(1, settings.width));
      if (settings.legacy) {
        const legacy = child.createElement('style');
        legacy.textContent = 'td { color: red; }';
        child.head.append(legacy);
      }
    });
    const load = () => {
      demo.grid.setColumnWidth('name', settings.width);
      iframe.srcdoc = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'self'; style-src 'self' 'nonce-${nonce}'; script-src 'self'"></head><body><table data-grid-csp${settings.pinned ? ' class="pinned"' : ''}><caption>Contacts</caption><thead><tr><th scope="col">Name</th><th scope="col">Office</th></tr></thead><tbody><tr><td>Ada</td><td>Bogot\u00e1</td></tr><tr><td>Lin</td><td>Medell\u00edn</td></tr></tbody></table></body></html>`;
    };

    demo.select(
      'Style strategy',
      [
        ['constructable', 'Constructable stylesheet'],
        ['nonce', 'Nonce'],
        ['external', 'External CSS'],
      ],
      (value) => {
        settings.strategy = value as GridStyleInjection;
        load();
      },
      settings.strategy,
    );
    demo.toggle('Provide nonce', true, (on) => {
      settings.nonce = on;
      load();
    });
    demo.toggle('Apply legacy inline styles', false, (on) => {
      settings.legacy = on;
      load();
    });
    const width = demo.input(
      'First column width',
      { type: 'number', min: '64', max: '480' },
      (value) => {
        settings.width = Number(value) || 160;
        load();
      },
    );
    width.value = String(settings.width);
    demo.toggle('Pin first column', false, (on) => {
      settings.pinned = on;
      load();
    });
    load();
  },
} satisfies Example;
