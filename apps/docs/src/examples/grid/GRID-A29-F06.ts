import {
  createGridHtmlRenderer,
  createGridHtmlSanitizer,
  type GridTrustedTypesPolicy,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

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
  controls: [
    {
      name: 'policy',
      label: 'Trusted Types policy',
      type: 'select',
      default: 'named',
      options: [
        { label: 'Built-in named', value: 'named' },
        { label: 'App supplied', value: 'app' },
        { label: 'None', value: 'none' },
      ],
    },
    {
      name: 'html',
      label: 'Enable HTML column',
      type: 'checkbox',
      default: true,
    },
  ],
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
  render(target, values) {
    const doc = target.ownerDocument;
    const frame = doc.createElement('iframe');
    frame.title = 'Grid with enforced Trusted Types';
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    status.textContent = '0 Trusted Types violations';
    const warning = doc.createElement('p');
    warning.setAttribute('role', 'status');
    frame.addEventListener('load', () => {
      const child = frame.contentDocument;
      const cell = child?.querySelector('td');
      if (!child || !cell) return;
      let violations = 0;
      child.addEventListener('securitypolicyviolation', () => {
        status.textContent = `${++violations} Trusted Types violations`;
      });
      let appPolicy: GridTrustedTypesPolicy | null | undefined;
      if (values.policy === 'none') appPolicy = null;
      if (values.policy === 'app') {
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
          warning.textContent = message;
        },
      });
      render(
        cell,
        '<strong>Product description</strong>',
        values.html ? 'html' : 'text',
      );
    });
    frame.srcdoc = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${policy}"></head><body><table><caption>Catalog</caption><thead><tr><th scope="col">Description</th></tr></thead><tbody><tr><td></td></tr></tbody></table></body></html>`;
    target.append(frame, status, warning);
  },
} satisfies Example;
