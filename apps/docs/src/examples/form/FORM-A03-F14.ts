import type { Example } from '../../lib/examples.js';
import { ACTIONS, formSources, renderForm } from '../../lib/form-example.js';

const fields = `<div><label for="a03f14-user">User name</label><input id="a03f14-user" name="user" required autocomplete="off" /></div>
${ACTIONS}`;

/** Stands for a server check. */
const isFree = async (value: unknown): Promise<string | undefined> => {
  await new Promise((resolve) => setTimeout(resolve, 600));
  return value === 'admin' ? 'That name is taken.' : undefined;
};

const example: Example = {
  featureId: 'FORM-A03-F14',
  title: 'Asynchronous rules',
  description:
    'An async validator holds the submit until it answers; an older answer that arrives late is dropped.',
  expectedBehavior:
    'Type admin to see the name refused after a moment; other names pass.',
  element: 'war-form',
  status: 'stable',
  controls: [],
  sources: formSources(' validate-on="change"', fields, "form.validators = {\n  user: async (value, { signal }) => {\n    const answer = await fetch(`/users/${encodeURIComponent(value)}`, { signal });\n    return answer.ok ? 'That name is taken.' : undefined;\n  },\n};"),
  async render(target, values) {
    void values;
    await renderForm(target, {
      fields,
      attributes: { 'validate-on': 'change' },
      properties: { validators: { user: isFree } },
    });
  },
};

export default example;
