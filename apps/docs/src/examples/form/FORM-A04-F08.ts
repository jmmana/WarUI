import type { Example } from '../../lib/examples.js';
import { ACTIONS, formSources, renderForm } from '../../lib/form-example.js';

const fields = `<div><label for="a04f08-code">Code</label><input id="a04f08-code" name="code" /></div>
${ACTIONS}`;

/** What `z.object({ code: z.string().startsWith('WR-') })` exposes. */
const codeSchema = {
  '~standard': {
    version: 1 as const,
    vendor: 'demo',
    validate: (value: unknown) =>
      String((value as { code?: unknown }).code ?? '').startsWith('WR-')
        ? { value }
        : { issues: [{ path: ['code'], message: 'Start the code with WR-.' }] },
  },
};

const example: Example = {
  featureId: 'FORM-A04-F08',
  title: 'Standard Schema (Zod, Valibot)',
  description:
    'schema accepts anything that implements Standard Schema, so a Zod or Valibot schema works without an adapter.',
  expectedBehavior:
    'A code that does not start with WR- is refused with the message of the schema.',
  element: 'war-form',
  status: 'stable',
  controls: [],
  sources: formSources('', fields, "import { z } from 'https://esm.sh/zod@3';\nform.schema = z.object({ code: z.string().startsWith('WR-') });"),
  async render(target, values) {
    void values;
    await renderForm(target, {
      fields,
      properties: { schema: codeSchema },
    });
  },
};

export default example;
