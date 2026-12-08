import type { Example } from '../../lib/examples.js';
import { mountEditDemo } from './_demo/edit-demo.js';

const source =
  "const e = mountEditDemo(target);\nconst payload = e.demo.code('Batch payload');\nlet fail = false;\ne.demo.toggle('Server rejects row 1', false, (on) => (fail = on));\ne.demo.button('Show batch', () => (payload.textContent = JSON.stringify(e.store.getBatch(), null, 1)));\ne.demo.button('Save all', () => {\n  void e.store.saveAll(async () => (fail ? ['1'] : [])).then((failed) => e.log.add(`saved; failed: ${failed.join() || 'none'}`));\n});\ne.demo.button('Discard all', () => e.store.discard());";

export default {
  featureId: 'GRID-A14-F24',
  title: 'Batch Edit Mode',
  description:
    'Collects adds, updates and deletes locally and sends them in one Save All action, with a summary and a Discard option. This reduces server calls and lets users review their work before submitting it.',
  expectedBehavior:
    'Changes build up with dirty markers. Save All sends one payload grouped into added, updated and deleted. On a partial failure, the rows that failed stay dirty with error messages, and the rows that succeeded are accepted.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "editMode: 'batch'",
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'saveAll(handler)',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'discardAll()',
      description: 'Specified surface; shown here with the headless kit.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    const e = mountEditDemo(target);
    const payload = e.demo.code('Batch payload');
    let fail = false;
    e.demo.toggle('Server rejects row 1', false, (on) => (fail = on));
    e.demo.button(
      'Show batch',
      () => (payload.textContent = JSON.stringify(e.store.getBatch(), null, 1)),
    );
    e.demo.button('Save all', () => {
      void e.store
        .saveAll(async () => (fail ? ['1'] : []))
        .then((failed) =>
          e.log.add(`saved; failed: ${failed.join() || 'none'}`),
        );
    });
    e.demo.button('Discard all', () => e.store.discard());
  },
} satisfies Example;
