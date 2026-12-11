import type { Example } from './examples.js';
import { allCodeViewSpecs as codeViewSpecs } from './code-view-specs-p1.js';
import {
  runSpec,
  type CodeViewEl,
  type CodeViewSpec,
} from './code-view-specs.js';

const tag = 'war-code-view';

function sources(spec: CodeViewSpec): Example['sources'] {
  const code = JSON.stringify(spec.code);
  const dialect = spec.dialect ? ` dialect="${spec.dialect}"` : '';
  const lang = `language="${spec.language}"${dialect}`;
  return {
    html: `<war-code-view id="view" ${lang} line-numbers></war-code-view>\n<script type="module">\n  import '@warlockcode/warui/components/code-view/war-code-view';\n  document.getElementById('view').code = ${code};\n</script>`,
    react: `import { WarCodeView } from '@warlockcode/warui-react';\n\nexport function Demo() {\n  return <WarCodeView ${lang} lineNumbers code={${code}} />;\n}`,
    angular: `<war-code-view ${lang} [lineNumbers]="true" [code]="source"></war-code-view>\n\n// component: source = ${code};`,
    vue: `<script setup lang="ts">\nimport '@warlockcode/warui/components/code-view/war-code-view';\nconst source = ${code};\n</script>\n<template>\n  <war-code-view ${lang} line-numbers :code.prop="source" />\n</template>`,
    blazor: `<WarCodeView Language="${spec.language}"${spec.dialect ? ` Dialect="${spec.dialect}"` : ''} LineNumbers="true" Code="@source" />\n@code {\n    private string source = ${code};\n}`,
  };
}

export function codeViewExample(spec: CodeViewSpec): Example {
  return {
    featureId: spec.id,
    title: spec.title,
    description: spec.description,
    expectedBehavior: spec.expectedBehavior,
    element: tag,
    status: 'experimental',
    controls: [
      {
        name: 'lineNumbers',
        label: 'Line numbers',
        type: 'checkbox',
        default: true,
      },
      { name: 'wrap', label: 'Wrap lines', type: 'checkbox', default: false },
    ],
    sources: sources(spec),
    async render(target, values) {
      await import('@warlockcode/warui/components/code-view/war-code-view');
      const doc = target.ownerDocument;
      const el = doc.createElement(tag) as CodeViewEl;
      Object.assign(el, {
        code: spec.code,
        language: spec.language,
        ...(spec.dialect ? { dialect: spec.dialect } : {}),
        ...spec.props,
        lineNumbers: values['lineNumbers'] === true,
        wrap: values['wrap'] === true,
      });
      const status = doc.createElement('p');
      status.setAttribute('role', 'status');
      status.textContent = 'Checking.';
      target.replaceChildren(el, status);
      const failures = await runSpec(spec, el);
      status.textContent = failures.length
        ? `Check failed: ${failures.join('; ')}`
        : 'Check passed for this sample.';
    },
  };
}

export const codeViewExamples: Record<string, Example> = Object.fromEntries(
  codeViewSpecs.map((spec) => [spec.id, codeViewExample(spec)]),
);
