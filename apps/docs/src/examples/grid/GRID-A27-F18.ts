import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';
import { createAiDemo, pretty } from './_demo/ai-demo.js';

const source = `const audit = assistant.audit;\naudit.setEnabled(true);\naudit.export();`;

export default {
  featureId: 'GRID-A27-F18',
  title: 'Local opt-in audit log',
  description:
    'An in-memory audit log, off by default, covers each stage and can redact prompts before export.',
  expectedBehavior:
    'With auditing on, the export lists translate, preview and execute entries and validates against the schema; redaction leaves no prompt text.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'assistant.audit',
      description:
        'record, export, validateExport and clear; never sent anywhere.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript module for Blazor interop\n' + source,
  },
  render(target) {
    const { grid, kit, provider, assistant, getFilters } = createAiDemo({});
    const demo = mountGridDemo(target, { grid });
    void [pretty, provider, assistant, getFilters, kit];
    const out = demo.code('Audit export');
    const valid = demo.output('Export validates', '', 'Audit');
    const count = demo.output('Audit entries', '0', 'Audit');
    demo.toggle('Enable audit log', false, (on) => {
      assistant.audit.setEnabled(on);
    });
    demo.toggle('Redact prompts', false, (on) => {
      assistant.audit.setRedactPrompts(on);
    });
    demo.button('Run: translate, preview, apply', async () => {
      const t = assistant.translate('sort by age secret-token');
      if (t.ok) {
        assistant.preview(t.ast);
        await assistant.applyPreview();
      }
      count.value = String(assistant.audit.list().length);
    });
    demo.button('Export audit log', () => {
      const text = assistant.audit.export();
      out.textContent = text;
      valid.value =
        assistant.audit.validateExport(text).length === 0 ? 'yes' : 'no';
    });
    demo.button('Clear audit log', () => {
      assistant.audit.clear();
      count.value = '0';
    });
  },
} satisfies Example;
