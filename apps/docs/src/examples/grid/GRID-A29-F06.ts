import {
  createGridHtmlRenderer,
  createGridHtmlSanitizer,
  type GridTrustedTypesPolicy,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `const render = createGridHtmlRenderer({
  trustedTypesPolicyName: 'war-grid',
  sanitizer: createGridHtmlSanitizer(),
});`;
const policy =
  "default-src 'self'; script-src 'self'; require-trusted-types-for 'script'; trusted-types war-grid app-grid";
type PolicyWindow = Window & {
  trustedTypes?: {
    createPolicy(
      name: string,
      rules: { createHTML(text: string): string },
    ): GridTrustedTypesPolicy;
  };
};
export default {
  featureId: 'GRID-A29-F06',
  title: 'Trusted Types for rich cells',
  description:
    'Render sanitized descriptions in a frame with enforced Trusted Types.',
  expectedBehavior:
    'A policy permits sanitized formatting. Without a policy the description remains literal.',
  controls: [],
  api: [
    { kind: 'Property', name: 'trustedTypesPolicyName' },
    { kind: 'Property', name: 'trustedTypesPolicy' },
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
    const settings = { policy: 'named', html: true };
    const demo = mountGridDemo(target, { height: 280 });
    const frame = doc.createElement('iframe');
    frame.title = 'Grid with enforced Trusted Types';
    frame.style.inlineSize = '100%';
    frame.style.blockSize = '8rem';
    demo.box('Trusted Types frame').append(frame);
    const status = demo.output(
      'Trusted Types violations',
      '0 Trusted Types violations',
      'Trusted Types',
    );
    const warning = demo.output('Trusted Types warning', '', 'Trusted Types');

    frame.addEventListener('load', () => {
      const child = frame.contentDocument;
      const cell = child?.querySelector('td');
      if (!child || !cell) return;
      let violations = 0;
      status.value = '0 Trusted Types violations';
      warning.value = '';
      child.addEventListener('securitypolicyviolation', () => {
        status.value = `${++violations} Trusted Types violations`;
      });
      let appPolicy: GridTrustedTypesPolicy | null | undefined;
      if (settings.policy === 'none') appPolicy = null;
      if (settings.policy === 'app') {
        const realm = child.defaultView as PolicyWindow | null;
        appPolicy =
          realm?.trustedTypes?.createPolicy('app-grid', {
            createHTML: (text) => text,
          }) ?? null;
      }
      const render = createGridHtmlRenderer({
        sanitizer: createGridHtmlSanitizer(),
        ...(appPolicy !== undefined && { trustedTypesPolicy: appPolicy }),
        onWarning(message) {
          warning.value = message;
        },
      });
      render(
        cell,
        '<strong>Product description</strong>',
        settings.html ? 'html' : 'text',
      );
    });
    const load = () => {
      frame.srcdoc = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${policy}"></head><body><table><caption>Catalog</caption><thead><tr><th scope="col">Description</th></tr></thead><tbody><tr><td></td></tr></tbody></table></body></html>`;
    };
    demo.select(
      'Trusted Types policy',
      [
        ['named', 'Built-in named'],
        ['app', 'App supplied'],
        ['none', 'None'],
      ],
      (value) => {
        settings.policy = value;
        load();
      },
      settings.policy,
    );
    demo.toggle('Enable HTML column', true, (on) => {
      settings.html = on;
      load();
    });
    load();
  },
} satisfies Example;
